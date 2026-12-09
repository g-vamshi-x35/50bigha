import { clean, clientIp, fail, limitByIp, MAX_PASSWORD, ok, readJson, sameOrigin, tooMany } from "@/lib/api";
import { DUMMY_HASH, ensureAdmin, hashPassword, needsRehash, startSession, verifyPassword } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/db";
import { isLimited, recordHit, resetLimit } from "@/lib/rate-limit";

const WINDOW = 15 * 60_000;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  // Overall cap per IP, plus a tighter cap on *failed* attempts per IP and per email.
  const flood = await limitByIp(request, "login", 60, WINDOW);
  if (flood) return flood;
  const body = await readJson(request);
  if (!body) return fail("Invalid request.");

  const email = clean(body.email, 120).toLowerCase();
  const password = String(body.password ?? "");
  if (!email || !password) return fail("Enter your email and password.");
  if (password.length > MAX_PASSWORD) return fail("Email or password is incorrect.", 401);

  const ipKey = `login-fail:ip:${clientIp(request)}`;
  const emailKey = `login-fail:email:${email}`;
  for (const [key, limit] of [[ipKey, 20], [emailKey, 8]] as const) {
    const l = await isLimited(key, limit, WINDOW);
    if (l.limited) return tooMany(l.retryAfter);
  }

  await ensureAdmin();
  const db = await readDb();
  const user = db.users.find((u) => u.email === email);
  // Always run the slow password check, so the response time doesn't reveal whether the email exists.
  const valid = verifyPassword(password, user?.passwordHash ?? DUMMY_HASH) && !!user;
  if (!user || !valid) {
    await Promise.all([recordHit(ipKey), recordHit(emailKey)]);
    return fail("Email or password is incorrect.", 401);
  }

  await resetLimit(emailKey);
  if (needsRehash(user.passwordHash)) {
    await updateDb((d) => {
      const u = d.users.find((x) => x.id === user.id);
      if (u) u.passwordHash = hashPassword(password);
    });
  }
  await startSession(user.id);
  return ok();
}
