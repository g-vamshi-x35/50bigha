import Link from "next/link";
import { Heart } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PropertyCard from "@/components/PropertyCard";
import StatCard from "./StatCard";
import { formatDate } from "@/lib/constants";
import type { Database, PublicUser } from "@/types";

/** Buyer dashboard: saved properties and the enquiries they've sent. */
export default function BuyerOverview({ db, user }: { db: Database; user: PublicUser }) {
  const savedIds = db.favorites
    .filter((f) => f.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((f) => f.propertyId);
  const saved = savedIds
    .map((id) => db.properties.find((p) => p.id === id))
    .filter((p) => p && p.status === "approved" && !p.closed)
    .map((p) => p!);
  const sent = db.enquiries
    .filter((e) => e.senderId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const aboutTitle = (propertyId: string | null, recipientId: string | null) => {
    if (propertyId) {
      const p = db.properties.find((x) => x.id === propertyId);
      return p ? { title: p.title, href: `/properties/${p.id}` } : { title: "A listing that has been removed" };
    }
    const b = db.builderProfiles.find((x) => x.userId === recipientId);
    return b ? { title: b.companyName, href: `/builders/${b.userId}` } : { title: "50 Bigha team" };
  };

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 sm:max-w-md">
        <StatCard label="Saved" value={saved.length} />
        <StatCard label="Enquiries sent" value={sent.length} />
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl text-ink">Saved properties</h2>
          <Link href="/properties" className="btn btn-outline btn-sm">
            Browse properties
          </Link>
        </div>
        <div className="mt-5">
          {saved.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No saved properties"
              text="Press “Save property” on any listing to keep it here."
              action={{ label: "Browse properties", href: "/properties" }}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-3xl text-ink">Enquiries you&apos;ve sent</h2>
        {sent.length === 0 ? (
          <p className="card mt-5 p-6 text-sm text-muted">You haven&apos;t sent any enquiries yet.</p>
        ) : (
          <ul className="card mt-5 divide-y divide-line">
            {sent.map((e) => {
              const about = aboutTitle(e.propertyId, e.recipientId);
              return (
                <li key={e.id} className="p-5">
                  <div className="flex flex-wrap justify-between gap-2">
                    {about.href ? (
                      <Link href={about.href} className="font-semibold text-ink hover:text-gold-dark">
                        {about.title}
                      </Link>
                    ) : (
                      <span className="font-semibold text-ink">{about.title}</span>
                    )}
                    <span className="text-xs text-muted">{formatDate(e.createdAt)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate">{e.message}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
