import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import BuilderLogo from "@/components/BuilderLogo";
import StatusBadge from "@/components/StatusBadge";
import ActionButton from "./ActionButton";
import StatCard from "./StatCard";
import { formatDate, formatPrice, PURPOSE_LABELS, ROLE_LABELS, STAGE_LABELS, uploadUrl } from "@/lib/constants";
import { newestFirst } from "@/lib/queries";
import type { Database } from "@/types";

/** Admin: approve / reject listings and projects, verify builders. */
export default function AdminOverview({ db }: { db: Database }) {
  const pendingProps = db.properties.filter((p) => p.status === "pending").sort(newestFirst);
  const pendingProjects = db.projects.filter((p) => p.status === "pending").sort(newestFirst);
  const allProps = [...db.properties].sort(newestFirst);
  const userById = (id: string) => db.users.find((u) => u.id === id);
  const builderName = (id: string) => db.builderProfiles.find((b) => b.userId === id)?.companyName ?? "Builder";

  const review = (kind: "property" | "project", id: string) => (
    <div className="flex flex-wrap gap-2">
      <ActionButton url="/api/admin/review" body={{ kind, id, status: "approved" }} className="btn btn-primary btn-sm">
        Approve
      </ActionButton>
      <ActionButton url="/api/admin/review" body={{ kind, id, status: "rejected" }} className="btn btn-danger btn-sm">
        Reject
      </ActionButton>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Users" value={db.users.length} />
        <StatCard label="Live listings" value={db.properties.filter((p) => p.status === "approved" && !p.closed).length} />
        <StatCard label="To review" value={pendingProps.length + pendingProjects.length} />
        <StatCard label="Subscribers" value={db.subscribers.length} />
      </div>

      <section>
        <h2 className="text-3xl text-ink">Listings waiting for review ({pendingProps.length})</h2>
        {pendingProps.length === 0 ? (
          <p className="card mt-4 p-6 text-sm text-muted">Nothing to review right now.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pendingProps.map((p) => {
              const owner = userById(p.ownerId);
              return (
                <li key={p.id} className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                  <div className="flex gap-1.5 overflow-x-auto">
                    {p.images.slice(0, 4).map((img) => (
                      // eslint-disable-next-line @next/next/no-img-element -- uploaded photo
                      <img key={img} src={uploadUrl(img)} alt="" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link href={`/properties/${p.id}`} className="font-semibold text-ink hover:text-gold-dark">
                      {p.title}
                    </Link>
                    <p className="text-muted">
                      {PURPOSE_LABELS[p.purpose]} · {p.category} · {formatPrice(p.price, p.purpose)} · {p.areaSqft} sqft
                    </p>
                    <p className="text-muted">
                      {p.locality}, {p.city}, {p.state}
                    </p>
                    <p className="text-muted">
                      Listed by {owner?.name} ({owner ? ROLE_LABELS[owner.role] : "?"}) · {p.contactName}, {p.contactPhone}
                    </p>
                  </div>
                  {review("property", p.id)}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-3xl text-ink">Builder projects waiting for review ({pendingProjects.length})</h2>
        {pendingProjects.length === 0 ? (
          <p className="card mt-4 p-6 text-sm text-muted">Nothing to review right now.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pendingProjects.map((p) => (
              <li key={p.id} className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                <div className="flex gap-1.5 overflow-x-auto">
                  {p.images.slice(0, 4).map((img) => (
                    // eslint-disable-next-line @next/next/no-img-element -- uploaded photo
                    <img key={img} src={uploadUrl(img)} alt="" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
                  ))}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold text-ink">{p.title}</p>
                  <p className="text-muted">
                    {STAGE_LABELS[p.stage]} · {p.location} · by{" "}
                    <Link href={`/builders/${p.builderId}`} className="underline">
                      {builderName(p.builderId)}
                    </Link>
                  </p>
                  <p className="line-clamp-2 text-muted">{p.description}</p>
                </div>
                {review("project", p.id)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-3xl text-ink">Builders ({db.builderProfiles.length})</h2>
        {db.builderProfiles.length === 0 ? (
          <p className="card mt-4 p-6 text-sm text-muted">No builder profiles yet.</p>
        ) : (
          <ul className="card mt-4 divide-y divide-line">
            {db.builderProfiles.map((b) => (
              <li key={b.userId} className="flex flex-wrap items-center gap-4 p-4">
                <BuilderLogo logo={b.logo} size={44} />
                <div className="min-w-0 flex-1 text-sm">
                  <Link href={`/builders/${b.userId}`} className="flex items-center gap-1 font-semibold text-ink hover:text-gold-dark">
                    {b.companyName} {b.verified && <BadgeCheck size={14} className="text-gold" />}
                  </Link>
                  <p className="text-muted">
                    {b.city} · {b.experienceYears} yrs · {b.phone} · {b.email}
                  </p>
                </div>
                <ActionButton
                  url="/api/admin/review"
                  body={{ kind: "builder", id: b.userId, verified: !b.verified }}
                  className={b.verified ? "btn btn-outline btn-sm" : "btn btn-primary btn-sm"}
                >
                  {b.verified ? "Remove verified badge" : "Mark verified"}
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-3xl text-ink">All listings ({allProps.length})</h2>
        {allProps.length === 0 ? (
          <p className="card mt-4 p-6 text-sm text-muted">No listings yet.</p>
        ) : (
          <div className="card mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="p-3">Property</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Added</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {allProps.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      <Link href={`/properties/${p.id}`} className="font-medium text-ink hover:text-gold-dark">
                        {p.title}
                      </Link>
                      <span className="block text-xs text-muted">
                        {p.city} · {formatPrice(p.price, p.purpose)}
                      </span>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={p.closed ? "closed" : p.status} />
                    </td>
                    <td className="p-3 text-muted">{formatDate(p.createdAt)}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        {p.status !== "approved" && (
                          <ActionButton url="/api/admin/review" body={{ kind: "property", id: p.id, status: "approved" }}>
                            Approve
                          </ActionButton>
                        )}
                        {p.status !== "rejected" && (
                          <ActionButton url="/api/admin/review" body={{ kind: "property", id: p.id, status: "rejected" }}>
                            Unpublish
                          </ActionButton>
                        )}
                        <ActionButton
                          url={`/api/properties/${p.id}`}
                          method="DELETE"
                          confirm="Permanently delete this listing (e.g. fake listing)?"
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
