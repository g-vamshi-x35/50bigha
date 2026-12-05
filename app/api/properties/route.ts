import { fail, ok, uploadGuard } from "@/lib/api";
import { LISTER_ROLES } from "@/lib/constants";
import { newId, now, updateDb } from "@/lib/db";
import { parseListingForm } from "@/lib/listing";
import { getImageFiles, MAX_IMAGES, saveImages, UploadError } from "@/lib/uploads";

/** Owner / seller adds a new listing. It waits for admin approval before going public. */
export async function POST(request: Request) {
  const g = await uploadGuard(request, LISTER_ROLES);
  if (g.error) return g.error;

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");

  const { fields, error } = parseListingForm(form);
  if (error || !fields) return fail(error ?? "Invalid listing.");

  const { files, error: fileError } = getImageFiles(form, "images");
  if (fileError) return fail(fileError);
  if (files.length === 0) return fail("Add at least one photo of the property.");
  if (files.length > MAX_IMAGES) return fail(`You can add up to ${MAX_IMAGES} photos.`);

  let images: string[];
  try {
    images = await saveImages(files);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }

  const id = newId();
  await updateDb((db) => {
    db.properties.push({
      ...fields,
      id,
      ownerId: g.user.id,
      images,
      status: "pending",
      closed: false,
      createdAt: now(),
      updatedAt: now(),
    });
  });
  return ok({ id }, 201);
}
