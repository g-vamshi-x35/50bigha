import { fail, isEmail, isPhone, ok, sameOrigin } from "@/lib/api";
import { hashPassword, startSession } from "@/lib/auth";
import { newId, now, updateDb } from "@/lib/db";
import { SIGNUP_ROLES } from "@/lib/constants";
import type { SignupRole } from "@/types";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request.");

  const name = String(body.name ?? "").trim().slice(0, 80);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 120);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  const password = String(body.password ?? "");
  const role = String(body.role ?? "") as SignupRole;

  if (!name) return fail("Please enter your name.");
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (!isPhone(phone)) return fail("Please enter a valid phone number.");
  if (password.length < 8) return fail("Password must be at least 8 characters.");
  if (!SIGNUP_ROLES.some((r) => r.value === role)) return fail("Please choose an account type.");
  if (email === process.env.ADMIN_EMAIL?.trim().toLowerCase()) {
    return fail("An account with this email already exists. Please sign in.", 409);
  }

  const userId = newId();
  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email === email)) return false;
    db.users.push({
      id: userId,
      name,
      email,
      phone,
      role,
      passwordHash: hashPassword(password),
      createdAt: now(),
    });
    return true;
  });
  if (!created) return fail("An account with this email already exists. Please sign in.", 409);

  await startSession(userId);
  return ok({ ok: true }, 201);
}
