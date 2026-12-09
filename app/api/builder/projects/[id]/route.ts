import { fail, guard, ok, uploadGuard } from "@/lib/api";
import { now, readDb, updateDb } from "@/lib/db";
import { parseProjectForm } from "@/lib/project";
import { BAD_UPLOAD, claimUploads, deleteImages, MAX_IMAGES, uploadNames } from "@/lib/uploads";

type Ctx = { params: Promise<{ id: string }> };

/** Edit a project; it goes back for admin review. */
export async function PATCH(request: Request, { params }: Ctx) {
  const { id } = await params;
  const g = await uploadGuard(request, ["builder"]);
  if (g.error) return g.error;

  const existing = (await readDb()).projects.find((p) => p.id === id);
  if (!existing || existing.builderId !== g.user.id) return fail("Project not found.", 404);

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");
  const { fields, error } = parseProjectForm(form);
  if (error || !fields) return fail(error ?? "Invalid project.");

  const keep = form
    .getAll("keepImages")
    .map(String)
    .filter((n) => existing.images.includes(n));
  const added = uploadNames(form, "newImages");
  if (keep.length + added.length === 0) return fail("Keep or add at least one photo.");
  if (keep.length + added.length > MAX_IMAGES) return fail(`You can have up to ${MAX_IMAGES} photos.`);

  const saved = await updateDb((d) => {
    const p = d.projects.find((x) => x.id === id);
    if (!p || !claimUploads(d, g.user.id, added)) return false;
    Object.assign(p, fields, { images: [...keep, ...added], status: "pending", updatedAt: now() });
    return true;
  });
  if (!saved) return fail(BAD_UPLOAD);
  await deleteImages(existing.images.filter((n) => !keep.includes(n)));
  return ok({ id });
}

/** The builder or an admin can delete a project. */
export async function DELETE(request: Request, { params }: Ctx) {
  const { id } = await params;
  const g = await guard(request);
  if (g.error) return g.error;

  const removed = await updateDb((db) => {
    const p = db.projects.find((x) => x.id === id);
    if (!p || (p.builderId !== g.user.id && g.user.role !== "admin")) return null;
    db.projects = db.projects.filter((x) => x.id !== id);
    return p;
  });
  if (!removed) return fail("Project not found.", 404);
  await deleteImages(removed.images);
  return ok();
}
