import { fail, isEmail, ok, sameOrigin } from "@/lib/api";
import { now, updateDb } from "@/lib/db";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 120);
  if (!isEmail(email)) return fail("Please enter a valid email address.");

  await updateDb((db) => {
    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.push({ email, createdAt: now() });
    }
  });
  return ok();
}
