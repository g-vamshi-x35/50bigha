import { clean, fail, isEmail, limitByIp, ok, readJson, sameOrigin } from "@/lib/api";
import { now, updateDb } from "@/lib/db";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const limited = await limitByIp(request, "newsletter", 5, 10 * 60_000);
  if (limited) return limited;
  const body = await readJson(request);
  const email = clean(body?.email, 120).toLowerCase();
  if (!isEmail(email)) return fail("Please enter a valid email address.");

  await updateDb((db) => {
    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.push({ email, createdAt: now() });
    }
  });
  return ok();
}
