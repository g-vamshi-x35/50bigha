import { fail, int, isEmail, isPhone, ok, str, uploadGuard } from "@/lib/api";
import { now, readDb, updateDb } from "@/lib/db";
import { SERVICE_TYPES } from "@/lib/constants";
import { deleteImages, getImageFiles, saveImages, UploadError } from "@/lib/uploads";

/** Builder creates or updates their public company profile (multipart, optional logo). */
export async function PUT(request: Request) {
  const g = await uploadGuard(request, ["builder"]);
  if (g.error) return g.error;

  const form = await request.formData().catch(() => null);
  if (!form) return fail("Invalid form data.");

  const companyName = str(form, "companyName", 100);
  const about = str(form, "about", 3000);
  const experienceYears = int(form, "experienceYears");
  const city = str(form, "city", 60);
  const phone = str(form, "phone", 20);
  const email = str(form, "email", 120);
  const website = str(form, "website", 200);
  const services = form.getAll("services").map(String).filter((s) => SERVICE_TYPES.includes(s));
  const removeLogo = form.get("removeLogo") === "on";

  if (companyName.length < 2) return fail("Enter your company name.");
  if (about.length < 30) return fail("Tell buyers about your company (at least 30 characters).");
  if (experienceYears === null || Number.isNaN(experienceYears) || experienceYears > 100) {
    return fail("Enter years of experience as a number.");
  }
  if (services.length === 0) return fail("Choose at least one service you offer.");
  if (!city) return fail("Enter the city you work in.");
  if (!isPhone(phone)) return fail("Enter a valid business phone number.");
  if (!isEmail(email)) return fail("Enter a valid business email.");
  if (website && !/^https?:\/\/\S+\.\S+/.test(website)) {
    return fail("Website must start with http:// or https://");
  }

  const { files, error } = getImageFiles(form, "logo");
  if (error) return fail(error);
  let newLogo: string | null = null;
  try {
    if (files[0]) [newLogo] = await saveImages([files[0]]);
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message);
    throw e;
  }

  const previous = (await readDb()).builderProfiles.find((b) => b.userId === g.user.id);
  const logo = newLogo ?? (removeLogo ? null : previous?.logo ?? null);

  await updateDb((db) => {
    const fields = { companyName, about, experienceYears, services, city, phone, email, website, logo, updatedAt: now() };
    const p = db.builderProfiles.find((b) => b.userId === g.user.id);
    if (p) Object.assign(p, fields);
    else db.builderProfiles.push({ userId: g.user.id, verified: false, ...fields });
  });
  if (previous?.logo && previous.logo !== logo) await deleteImages([previous.logo]);
  return ok();
}
