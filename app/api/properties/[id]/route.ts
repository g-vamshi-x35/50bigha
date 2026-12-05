import { fail, guard, ok, uploadGuard } from "@/lib/api";
import { LISTER_ROLES } from "@/lib/constants";
import { now, readDb, updateDb } from "@/lib/db";
import { parseListingForm } from "@/lib/listing";
import { deleteImages, getImageFiles, MAX_IMAGES, saveImages, UploadError } from "@/lib/uploads";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Edit a listing (multipart form) or mark it sold/rented (JSON `{ closed: boolean }`).
 * A full edit sends the listing back for admin review.
 */
export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const g = await uploadGuard(request, LISTER_ROLES);
  if (g.error) return g.error;

  const db = await readDb();
  const existing = db.properties.find((p) => p.id === id);
  if (!existing || existing.ownerId !== g.user.id) return fail("Listing not found.", 404);

  if (request.headers.get("content-type")?.includes("application/json")) {
    const body = await request.json().catch(() => null);
    if (typeof body?.closed !== "boolean") return fail("Invalid request.");
    await updateDb((d) => {
      const p = d.properties.find((x) => x.id === id);
      if (p) {
        p.closed = body.closed;
        p.updatedAt = now();
      }
    });
    return ok();
  }

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");
  const { fields, error } = parseListingForm(form);
  if (error || !fields) return fail(error ?? "Invalid listing.");

  const keep = form
    .getAll("keepImages")
    .map(String)
    .filter((n) => existing.images.includes(n));
  const { files, error: fileError } = getImageFiles(form, "images");
  if (fileError) return fail(fileError);
  if (keep.length + files.length === 0) return fail("Keep or add at least one photo.");
  if (keep.length + files.length > MAX_IMAGES) return fail(`You can have up to ${MAX_IMAGES} photos.`);

  let added: string[];
  try {
    added = await saveImages(files);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }

  await updateDb((d) => {
    const p = d.properties.find((x) => x.id === id);
    if (!p) return;
    Object.assign(p, fields, { images: [...keep, ...added], status: "pending", updatedAt: now() });
  });
  await deleteImages(existing.images.filter((n) => !keep.includes(n)));
  return ok({ id });
}

/** The lister or an admin can delete a listing. */
export async function DELETE(request: Request, { params }: Ctx) {
  const { id } = await params;
  const g = await guard(request);
  if (g.error) return g.error;

  const removed = await updateDb((db) => {
    const p = db.properties.find((x) => x.id === id);
    if (!p || (p.ownerId !== g.user.id && g.user.role !== "admin")) return null;
    db.properties = db.properties.filter((x) => x.id !== id);
    db.favorites = db.favorites.filter((f) => f.propertyId !== id);
    return p;
  });
  if (!removed) return fail("Listing not found.", 404);
  await deleteImages(removed.images);
  return ok();
}
