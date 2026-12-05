import { fail, ok, uploadGuard } from "@/lib/api";
import { newId, now, readDb, updateDb } from "@/lib/db";
import { parseProjectForm } from "@/lib/project";
import { getImageFiles, MAX_IMAGES, saveImages, UploadError } from "@/lib/uploads";

/** Builder adds a past or current project. It waits for admin approval before going public. */
export async function POST(request: Request) {
  const g = await uploadGuard(request, ["builder"]);
  if (g.error) return g.error;

  const db = await readDb();
  if (!db.builderProfiles.some((b) => b.userId === g.user.id)) {
    return fail("Set up your company profile before adding projects.");
  }

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");
  const { fields, error } = parseProjectForm(form);
  if (error || !fields) return fail(error ?? "Invalid project.");

  const { files, error: fileError } = getImageFiles(form, "images");
  if (fileError) return fail(fileError);
  if (files.length === 0) return fail("Add at least one photo of the project.");
  if (files.length > MAX_IMAGES) return fail(`You can add up to ${MAX_IMAGES} photos.`);

  let images: string[];
  try {
    images = await saveImages(files);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }

  const id = newId();
  await updateDb((d) => {
    d.projects.push({
      ...fields,
      id,
      builderId: g.user.id,
      images,
      status: "pending",
      createdAt: now(),
      updatedAt: now(),
    });
  });
  return ok({ id }, 201);
}
