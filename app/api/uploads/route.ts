import { bodyTooLarge, fail, guard, ok, tooMany } from "@/lib/api";
import { updateDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { addPending, deleteImages, MAX_IMAGE_BYTES, saveImage, UploadError } from "@/lib/uploads";

/**
 * Uploads ONE photo (multipart field `file`) and returns its name. Forms upload photos one by one
 * (already shrunk in the browser), then send the names when saving — this keeps every request
 * under Vercel's 4.5 MB body limit.
 */
export async function POST(request: Request) {
  const g = await guard(request, ["owner", "seller", "builder"]);
  if (g.error) return g.error;
  const big = bodyTooLarge(request, MAX_IMAGE_BYTES + 64 * 1024);
  if (big) return big;
  const r = await rateLimit(`photo:user:${g.user.id}`, 150, 60 * 60_000);
  if (!r.ok) return tooMany(r.retryAfter);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return fail("Choose a photo to upload.");

  let name: string;
  try {
    name = await saveImage(file);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }
  const { ok: accepted, stale } = await updateDb((db) => addPending(db, g.user.id, name));
  await deleteImages(accepted ? stale : [...stale, name]);
  if (!accepted) return fail("Too many unsaved photos. Save your form first, then add more.", 429);
  return ok({ name }, 201);
}
