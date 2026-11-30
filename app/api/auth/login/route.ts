import { fail, ok, sameOrigin } from "@/lib/api";
import { ensureAdmin, startSession, verifyPassword } from "@/lib/auth";
import { readDb } from "@/lib/db";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request.");

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return fail("Enter your email and password.");

  await ensureAdmin();
  const db = await readDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return fail("Email or password is incorrect.", 401);
  }

  await startSession(user.id);
  return ok();
}
