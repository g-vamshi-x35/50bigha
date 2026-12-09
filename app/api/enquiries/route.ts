import { clean, fail, isEmail, isPhone, limitByIp, ok, readJson, sameOrigin } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { newId, now, updateDb } from "@/lib/db";

/**
 * Send an enquiry. With `propertyId` it goes to the lister, with `builderId` (and optional
 * `projectId`) it goes to the builder, and with neither it goes to the 50 Bigha team.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request blocked.", 403);
  const limited = await limitByIp(request, "enquiry", 10, 10 * 60_000);
  if (limited) return limited;
  const body = await readJson(request);
  if (!body) return fail("Invalid request.");

  const name = clean(body.name, 80);
  const email = clean(body.email, 120);
  const phone = clean(body.phone, 20);
  const message = clean(body.message, 2000);
  const propertyId = body.propertyId ? clean(body.propertyId, 64) : null;
  const builderId = body.builderId ? clean(body.builderId, 64) : null;
  const projectId = body.projectId ? clean(body.projectId, 64) : null;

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
