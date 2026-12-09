import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { del, get, put } from "@vercel/blob";
import { DATA_DIR } from "./db";
import type { Database } from "@/types";

/**
 * Photo storage.
 * - **Production (Vercel):** a *private* Vercel Blob store (connecting it sets `BLOB_STORE_ID`
 *   or `BLOB_READ_WRITE_TOKEN`). Photos are served through `/api/uploads/<name>`.
 * - **Your computer:** `.data/uploads/` (git-ignored).
 */
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
/** One photo per request. Vercel Functions accept bodies up to 4.5 MB; the browser shrinks photos first. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGES = 10;
/** Unattached uploads older than this are deleted. */
const PENDING_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_PENDING_PER_USER = 40;

const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const blobPath = (name: string) => `uploads/${name}`;

export const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/** Detect the real image type from the file's first bytes instead of trusting its name. */
function detectExtension(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

/** Name format of stored files, e.g. `3f2a...e1.jpg`. Used to reject path tricks. */
export const isUploadName = (name: string) => /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name);

export class UploadError extends Error {}

/** Checks and stores one image. Returns its stored name. Throws UploadError with a user-facing message. */
export async function saveImage(file: File): Promise<string> {
  if (file.size === 0) throw new UploadError("That photo is empty.");
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError("That photo is larger than 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = detectExtension(bytes);
  if (!ext) throw new UploadError("Only JPG, PNG or WebP photos can be uploaded.");
  const name = `${randomUUID()}.${ext}`;
  if (blobEnabled()) {
    await put(blobPath(name), bytes, {
      access: "private",
      contentType: IMAGE_TYPES[ext],
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
  } else {
    if (process.env.VERCEL) {
      throw new Error("No photo storage connected. In Vercel, open the project → Storage → add a Blob store, then redeploy.");
    }
    await fs.mkdir(UPLOAD_DIR, { recursive: true, mode: 0o700 });
    await fs.writeFile(path.join(UPLOAD_DIR, name), bytes, { mode: 0o600 });
  }
  return name;
}

/** Reads a stored image for serving. Returns null when it doesn't exist. */
export async function readImage(name: string): Promise<{ body: ReadableStream<Uint8Array> | Uint8Array<ArrayBuffer>; type: string } | null> {
  if (!isUploadName(name)) return null;
  const type = IMAGE_TYPES[name.split(".").pop()!];
  if (blobEnabled()) {
    const res = await get(blobPath(name), { access: "private" }).catch(() => null);
    return res && res.statusCode === 200 ? { body: res.stream, type } : null;
  }
  try {
    return { body: new Uint8Array(await fs.readFile(path.join(UPLOAD_DIR, name))), type };
  } catch {
    return null;
  }
}

export async function deleteImages(names: (string | null | undefined)[]) {
  const valid = names.filter((n): n is string => !!n && isUploadName(n));
  if (!valid.length) return;
  if (blobEnabled()) {
    await del(valid.map(blobPath)).catch(() => undefined);
    return;
  }
  await Promise.all(valid.map((n) => fs.unlink(path.join(UPLOAD_DIR, n)).catch(() => undefined)));
}

/** Records a fresh upload as belonging to this user until a form attaches it. Returns stale names to delete. */
export function addPending(db: Database, userId: string, name: string): { ok: boolean; stale: string[] } {
  const cutoff = Date.now() - PENDING_TTL_MS;
  const stale = db.pendingUploads.filter((u) => new Date(u.createdAt).getTime() < cutoff).map((u) => u.name);
  db.pendingUploads = db.pendingUploads.filter((u) => !stale.includes(u.name));
  if (db.pendingUploads.filter((u) => u.userId === userId).length >= MAX_PENDING_PER_USER) {
    return { ok: false, stale };
  }
  db.pendingUploads.push({ name, userId, createdAt: new Date().toISOString() });
  return { ok: true, stale };
}

/**
 * Attaches uploaded photos to something being saved. Every name must be a pending upload of this
 * same user — so nobody can attach (and later delete) someone else's photo. Call inside updateDb.
 */
export function claimUploads(db: Database, userId: string, names: string[]): boolean {
  const mine = new Set(db.pendingUploads.filter((u) => u.userId === userId).map((u) => u.name));
  if (!names.every((n) => mine.has(n))) return false;
  const claimed = new Set(names);
  db.pendingUploads = db.pendingUploads.filter((u) => !claimed.has(u.name));
  return true;
}

/** Reads uploaded-photo names from a form field (unique, valid format only). */
export function uploadNames(form: FormData, field: string): string[] {
  return [...new Set(form.getAll(field).map(String).filter(isUploadName))];
}

export const BAD_UPLOAD = "Some photos didn't finish uploading. Please remove them and add them again.";
