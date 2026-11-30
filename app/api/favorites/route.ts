import { fail, guard, ok } from "@/lib/api";
import { now, updateDb } from "@/lib/db";

/** Toggle a saved property for the signed-in user. */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.error) return g.error;
  const body = await request.json().catch(() => null);
  const propertyId = String(body?.propertyId ?? "");

  const result = await updateDb((db) => {
    const property = db.properties.find((p) => p.id === propertyId && p.status === "approved");
    if (!property) return null;
    const i = db.favorites.findIndex((f) => f.userId === g.user.id && f.propertyId === propertyId);
    if (i >= 0) {
      db.favorites.splice(i, 1);
      return false;
    }
    db.favorites.push({ userId: g.user.id, propertyId, createdAt: now() });
    return true;
  });
  if (result === null) return fail("Property not found.", 404);
  return ok({ saved: result });
}
