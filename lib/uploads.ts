import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { DATA_DIR } from "./db";

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES = 10;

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
export const isUploadName = (name: string) =>
  /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(name);

/** Pull image files out of a form field, returning an error message if any is invalid. */
export function getImageFiles(form: FormData, field: string): { files: File[]; error?: string } {
  const files = form
    .getAll(field)
    .filter((v): v is File => typeof v !== "string" && v.size > 0);
  for (const f of files) {
    if (f.size > MAX_IMAGE_BYTES) return { files: [], error: `"${f.name}" is larger than 5 MB.` };
  }
  return { files };
}

/** Saves images and returns their stored names. Throws a user-facing message on bad files. */
export async function saveImages(files: File[]): Promise<string[]> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true, mode: 0o700 });
  const prepared: { name: string; bytes: Buffer }[] = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = detectExtension(bytes);
    if (!ext) throw new UploadError(`"${file.name}" is not a JPG, PNG or WebP image.`);
    prepared.push({ name: `${randomUUID()}.${ext}`, bytes });
  }
  await Promise.all(prepared.map((p) => fs.writeFile(path.join(UPLOAD_DIR, p.name), p.bytes, { mode: 0o600 })));
  return prepared.map((p) => p.name);
}

export async function deleteImages(names: (string | null | undefined)[]) {
  await Promise.all(
    names
      .filter((n): n is string => !!n && isUploadName(n))
      .map((n) => fs.unlink(path.join(UPLOAD_DIR, n)).catch(() => undefined))
  );
}

export class UploadError extends Error {}
