import { fail, guard, isPhone, ok } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { updateDb } from "@/lib/db";

/** Update your own name / phone, and optionally change password. */
export async function PATCH(request: Request) {
  const g = await guard(request);
  if (g.error) return g.error;
  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request.");

  const name = String(body.name ?? "").trim().slice(0, 80);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!name) return fail("Please enter your name.");
  if (phone && !isPhone(phone)) return fail("Please enter a valid phone number.");
  if (newPassword && newPassword.length < 8) return fail("New password must be at least 8 characters.");

  const result = await updateDb((db) => {
    const user = db.users.find((u) => u.id === g.user.id);
    if (!user) return "missing";
    if (newPassword) {
      if (!verifyPassword(currentPassword, user.passwordHash)) return "badpass";
      user.passwordHash = hashPassword(newPassword);
    }
    user.name = name;
    user.phone = phone;
    return "ok";
  });
  if (result === "badpass") return fail("Current password is incorrect.");
  if (result === "missing") return fail("Account not found.", 404);
  return ok();
}
