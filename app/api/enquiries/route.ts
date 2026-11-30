import { fail, isEmail, isPhone, ok, sameOrigin } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { newId, now, updateDb } from "@/lib/db";

/**
 * Send an enquiry. With `propertyId` it goes to the lister, with `builderId` (and optional
 * `projectId`) it goes to the builder, and with neither it goes to the 50 Bigha team.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const body = await request.json().catch(() => null);
  if (!body) return fail("Invalid request.");

  const name = String(body.name ?? "").trim().slice(0, 80);
  const email = String(body.email ?? "").trim().slice(0, 120);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  const message = String(body.message ?? "").trim().slice(0, 2000);
  const propertyId = body.propertyId ? String(body.propertyId) : null;
  const builderId = body.builderId ? String(body.builderId) : null;
  const projectId = body.projectId ? String(body.projectId) : null;

  if (!name) return fail("Please enter your name.");
  if (!isEmail(email)) return fail("Please enter a valid email address.");
  if (!isPhone(phone)) return fail("Please enter a valid phone number.");
  if (message.length < 10) return fail("Please write a message (at least 10 characters).");

  const sender = await getCurrentUser();

  const result = await updateDb((db) => {
    let recipientId: string | null = null;
    if (propertyId) {
      const p = db.properties.find((x) => x.id === propertyId && x.status === "approved");
      if (!p) return "notfound";
      recipientId = p.ownerId;
    } else if (builderId) {
      const b = db.builderProfiles.find((x) => x.userId === builderId);
      if (!b) return "notfound";
      if (projectId && !db.projects.some((x) => x.id === projectId && x.builderId === builderId)) {
        return "notfound";
      }
      recipientId = b.userId;
    }
    if (sender && recipientId === sender.id) return "self";
    db.enquiries.push({
      id: newId(),
      propertyId,
      projectId: builderId ? projectId : null,
      recipientId,
      senderId: sender?.id ?? null,
      name,
      email,
      phone,
      message,
      createdAt: now(),
    });
    return "ok";
  });

  if (result === "notfound") return fail("That listing is no longer available.", 404);
  if (result === "self") return fail("This is your own listing.");
  return ok({ ok: true }, 201);
}
