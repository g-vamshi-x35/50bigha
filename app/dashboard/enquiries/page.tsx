import EnquiryList from "@/components/dashboard/EnquiryList";
import { requireUser } from "@/lib/auth";
import { liveDb, newestFirst } from "@/lib/queries";

export default async function EnquiriesPage() {
  const user = await requireUser(["owner", "seller", "builder", "admin"]);
  const db = await liveDb();
  const isAdmin = user.role === "admin";

  // Admins see messages sent to the 50 Bigha team (contact form); others see their own.
  const enquiries = db.enquiries
    .filter((e) => (isAdmin ? e.recipientId === null : e.recipientId === user.id))
    .sort(newestFirst);

  const titles: Record<string, { title: string; href?: string }> = {};
  for (const p of db.properties) titles[p.id] = { title: p.title, href: `/properties/${p.id}` };
  for (const p of db.projects) titles[p.id] = { title: p.title };

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-6 text-3xl text-ink">
          {isAdmin ? "Contact form messages" : "Enquiries"} ({enquiries.length})
        </h2>
        <EnquiryList enquiries={enquiries} titles={titles} />
      </section>
      {isAdmin && (
        <section>
          <h2 className="mb-4 text-3xl text-ink">Newsletter subscribers ({db.subscribers.length})</h2>
          {db.subscribers.length === 0 ? (
            <p className="card p-6 text-sm text-muted">No subscribers yet.</p>
          ) : (
            <ul className="card divide-y divide-line text-sm">
              {db.subscribers.map((s) => (
                <li key={s.email} className="p-3 text-slate">
                  {s.email}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
