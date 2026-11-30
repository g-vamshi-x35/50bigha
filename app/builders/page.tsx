import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Building2, MapPin } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import BuilderLogo from "@/components/BuilderLogo";
import { getPublicBuilders } from "@/lib/queries";
import { uploadUrl } from "@/lib/constants";

export const metadata: Metadata = { title: "Builders" };

export default async function BuildersPage() {
  const builders = await getPublicBuilders();

  return (
    <>
      <PageHeader
        eyebrow="Builders"
        title="Builders and developers"
        text="See each builder's experience and completed projects, then contact them directly."
      />
      <section className="page py-10 sm:py-14">
        {builders.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No builders yet"
            text="Builder companies will appear here with their experience and project photos once they set up their profile."
            action={{ label: "Join as a builder", href: "/signup?role=builder" }}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {builders.map(({ profile, projects }) => (
              <Link
                key={profile.userId}
                href={`/builders/${profile.userId}`}
                className="card group block overflow-hidden transition-colors hover:border-gold"
              >
                {projects[0] && (
                  <div className="aspect-[16/7] overflow-hidden bg-line">
                    {/* eslint-disable-next-line @next/next/no-img-element -- builder-uploaded project photo */}
                    <img
                      src={uploadUrl(projects[0].images[0])}
                      alt={projects[0].title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex items-start gap-4 p-5">
                  <BuilderLogo logo={profile.logo} />
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-1.5 text-2xl text-ink">
                      {profile.companyName}
                      {profile.verified && <BadgeCheck size={18} className="text-gold" aria-label="Verified" />}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                      <MapPin size={13} className="text-gold" /> {profile.city}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate">{profile.about}</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                      {profile.experienceYears} yrs experience · {projects.length} project{projects.length === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
