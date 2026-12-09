import { fail, ok, uploadGuard } from "@/lib/api";
import { LISTER_ROLES } from "@/lib/constants";
import { newId, now, updateDb } from "@/lib/db";
import { parseListingForm } from "@/lib/listing";
import { BAD_UPLOAD, claimUploads, MAX_IMAGES, uploadNames } from "@/lib/uploads";

/** Owner / seller adds a new listing. It waits for admin approval before going public. */
export async function POST(request: Request) {
  const g = await uploadGuard(request, LISTER_ROLES);
  if (g.error) return g.error;

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");

  const { fields, error } = parseListingForm(form);
  if (error || !fields) return fail(error ?? "Invalid listing.");

  const images = uploadNames(form, "newImages");
  if (images.length === 0) return fail("Add at least one photo of the property.");
  if (images.length > MAX_IMAGES) return fail(`You can add up to ${MAX_IMAGES} photos.`);

  const id = newId();
  const saved = await updateDb((db) => {
    if (!claimUploads(db, g.user.id, images)) return false;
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
    return true;
  });
  if (!saved) return fail(BAD_UPLOAD);
  return ok({ id }, 201);
}
