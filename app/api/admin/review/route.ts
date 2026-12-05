import { fail, guard, ok, readJson } from "@/lib/api";
import { now, updateDb } from "@/lib/db";

/**
 * Admin moderation:
 *  - { kind: "property" | "project", id, status: "approved" | "rejected" }
 *  - { kind: "builder", id: builderUserId, verified: boolean }
 */
export async function POST(request: Request) {
  const g = await guard(request, ["admin"]);
  if (g.error) return g.error;
  const body = await readJson(request);
  const kind = String(body?.kind ?? "");
  const id = String(body?.id ?? "");

  const found = await updateDb((db) => {
    if (kind === "builder") {
      const b = db.builderProfiles.find((x) => x.userId === id);
      if (!b || typeof body?.verified !== "boolean") return false;
      b.verified = body.verified as boolean;
      return true;
    }
    const status = body?.status;
    if (status !== "approved" && status !== "rejected") return false;
    const list = kind === "property" ? db.properties : kind === "project" ? db.projects : null;
    const item = list?.find((x) => x.id === id);
    if (!item) return false;
    item.status = status;
    item.updatedAt = now();
    return true;
  });
  if (!found) return fail("Item not found.", 404);
  return ok();
}
