import { clean, fail, guard, isPhone, MAX_PASSWORD, MIN_PASSWORD, ok, readJson, tooMany } from "@/lib/api";
import { hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { updateDb } from "@/lib/db";

/** Update your own name / phone, and optionally change password. */
export async function PATCH(request: Request) {
  const g = await guard(request);
  if (g.error) return g.error;
  const r = await rateLimit(`account:user:${g.user.id}`, 10, 15 * 60_000);
  if (!r.ok) return tooMany(r.retryAfter);
  const body = await readJson(request);
  if (!body) return fail("Invalid request.");

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 20);
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");

  if (!name) return fail("Please enter your name.");
  if (phone && !isPhone(phone)) return fail("Please enter a valid phone number.");
  if (newPassword && newPassword.length < MIN_PASSWORD) return fail("New password must be at least 8 characters.");
  if (newPassword.length > MAX_PASSWORD || currentPassword.length > MAX_PASSWORD) {
    return fail("Password must be 128 characters or fewer.");
  }

  const result = await updateDb((db) => {
    const user = db.users.find((u) => u.id === g.user.id);
    if (!user) return "missing";
    if (newPassword) {
      if (!verifyPassword(currentPassword, user.passwordHash)) return "badpass";
      user.passwordHash = hashPassword(newPassword);
      // Sign out every other device that was using the old password.
      db.sessions = db.sessions.filter((s) => s.userId !== user.id);
    }
    user.name = name;
    user.phone = phone;
    return "ok";
  });
  if (result === "badpass") return fail("Current password is incorrect.");
  if (result === "missing") return fail("Account not found.", 404);
  // The password change removed all sessions; give this device a fresh one.
  if (newPassword) await startSession(g.user.id);
  return ok();
}
