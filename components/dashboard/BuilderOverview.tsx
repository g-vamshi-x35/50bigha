import Link from "next/link";
import { BadgeCheck, Building2, Eye, Pencil, Plus } from "lucide-react";
import BuilderLogo from "@/components/BuilderLogo";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import ActionButton from "./ActionButton";
import StatCard from "./StatCard";
import { STAGE_LABELS, uploadUrl } from "@/lib/constants";
import { newestFirst } from "@/lib/queries";
import type { Database, PublicUser } from "@/types";

/** Builder dashboard: company profile status and projects. */
export default function BuilderOverview({ db, user }: { db: Database; user: PublicUser }) {
  const profile = db.builderProfiles.find((b) => b.userId === user.id);
  const projects = db.projects.filter((p) => p.builderId === user.id).sort(newestFirst);
  const enquiries = db.enquiries.filter((e) => e.recipientId === user.id).length;

  if (!profile) {
    return (
      <EmptyState
        icon={Building2}
        title="Set up your company profile"
        text="Add your company name, years of experience, city, contact details and logo. Then you can add your projects with photos."
        action={{ label: "Create company profile", href: "/dashboard/company" }}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <BuilderLogo logo={profile.logo} size={64} />
        <div className="flex-1">
          <p className="flex items-center gap-2 text-2xl font-semibold text-ink">
            {profile.companyName}
            {profile.verified ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                <BadgeCheck size={13} /> Verified
              </span>
            ) : (
              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Verification pending
              </span>
            )}
          </p>
          <p className="text-sm text-muted">
            {profile.city} · {profile.experienceYears} years of experience
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/builders/${user.id}`} className="btn btn-outline btn-sm">
            <Eye size={13} /> Public page
          </Link>
          <Link href="/dashboard/company" className="btn btn-outline btn-sm">
            <Pencil size={13} /> Edit profile
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Projects" value={projects.length} />
        <StatCard label="Live projects" value={projects.filter((p) => p.status === "approved").length} />
        <StatCard label="Enquiries" value={enquiries} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl text-ink">My projects</h2>
        <Link href="/dashboard/projects/new" className="btn btn-primary">
          <Plus size={15} /> Add project
        </Link>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No projects yet"
          text="Add completed, ongoing or upcoming projects with photos to show buyers your experience."
          action={{ label: "Add your first project", href: "/dashboard/projects/new" }}
        />
      ) : (
        <ul className="space-y-4">
          {projects.map((p) => (
            <li key={p.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- builder-uploaded photo */}
              <img src={uploadUrl(p.images[0])} alt="" className="aspect-[4/3] w-full rounded-xl object-cover sm:w-40" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={p.status} />
                  <span className="text-xs text-muted">{STAGE_LABELS[p.stage]}</span>
                </div>
                <p className="mt-1.5 truncate font-semibold text-ink">{p.title}</p>
                <p className="text-sm text-muted">{p.location}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/dashboard/projects/${p.id}/edit`} className="btn btn-outline btn-sm">
                  <Pencil size={13} /> Edit
                </Link>
                <ActionButton
                  url={`/api/builder/projects/${p.id}`}
                  method="DELETE"
                  confirm="Delete this project and its photos? This can't be undone."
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
