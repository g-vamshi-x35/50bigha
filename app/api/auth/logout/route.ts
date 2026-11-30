import { fail, ok, sameOrigin } from "@/lib/api";
import { endSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  await endSession();
  return ok();
}
