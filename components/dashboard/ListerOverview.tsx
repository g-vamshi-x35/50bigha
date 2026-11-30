import Link from "next/link";
import { Eye, Home, Pencil, Plus } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ActionButton from "./ActionButton";
import StatCard from "./StatCard";
import { formatDate, formatPrice, PURPOSE_LABELS, uploadUrl } from "@/lib/constants";
import { newestFirst } from "@/lib/queries";
import type { Database, PublicUser } from "@/types";

/** Owner & seller dashboard: their listings with status and actions. */
export default function ListerOverview({ db, user }: { db: Database; user: PublicUser }) {
  const mine = db.properties.filter((p) => p.ownerId === user.id).sort(newestFirst);
  const live = mine.filter((p) => p.status === "approved" && !p.closed).length;
  const pending = mine.filter((p) => p.status === "pending").length;
  const enquiries = db.enquiries.filter((e) => e.recipientId === user.id).length;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total listings" value={mine.length} />
        <StatCard label="Live" value={live} />
        <StatCard label="Waiting for review" value={pending} />
        <StatCard label="Enquiries" value={enquiries} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl text-ink">My listings</h2>
        <Link href="/dashboard/listings/new" className="btn btn-primary">
          <Plus size={15} /> Add property
        </Link>
      </div>

      {mine.length === 0 ? (
        <EmptyState
          icon={Home}
          title="You haven't listed a property yet"
          text="Add your first property with photos. Once our team checks it, it appears on the website for buyers and tenants."
          action={{ label: "Add your first property", href: "/dashboard/listings/new" }}
        />
      ) : (
        <ul className="space-y-4">
          {mine.map((p) => (
            <li key={p.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- owner-uploaded photo */}
              <img src={uploadUrl(p.images[0])} alt="" className="aspect-[4/3] w-full rounded-xl object-cover sm:w-40" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={p.closed ? "closed" : p.status} />
                  <span className="text-xs text-muted">
                    {PURPOSE_LABELS[p.purpose]} · {p.category} · added {formatDate(p.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 truncate font-semibold text-ink">{p.title}</p>
                <p className="text-sm text-muted">
                  {formatPrice(p.price, p.purpose)} · {p.locality}, {p.city}
                </p>
                {p.status === "rejected" && (
                  <p className="mt-1 text-xs text-red-700">
                    Our team couldn&apos;t approve this listing. Check the details and photos, then edit it to send it for review again.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/properties/${p.id}`} className="btn btn-outline btn-sm">
                  <Eye size={13} /> View
                </Link>
                <Link href={`/dashboard/listings/${p.id}/edit`} className="btn btn-outline btn-sm">
                  <Pencil size={13} /> Edit
                </Link>
                {p.status === "approved" && (
                  <ActionButton url={`/api/properties/${p.id}`} method="PATCH" body={{ closed: !p.closed }}>
                    {p.closed ? "Mark available" : p.purpose === "rent" ? "Mark rented" : "Mark sold"}
                  </ActionButton>
                )}
                <ActionButton
                  url={`/api/properties/${p.id}`}
                  method="DELETE"
                  confirm="Delete this listing and its photos? This can't be undone."
                  className="btn btn-danger btn-sm"
                >
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
