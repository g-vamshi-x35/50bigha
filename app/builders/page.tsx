import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Building2, MapPin } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import BuilderLogo from "@/components/BuilderLogo";
import { getPublicBuilders } from "@/lib/queries";
import { SERVICE_TYPES, uploadUrl } from "@/lib/constants";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Builders & services",
  description: "Builders, contractors, architects, interior designers and other property services in Raipur.",
};

export default async function BuildersPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [all, { service = "" }] = await Promise.all([getPublicBuilders(), searchParams]);
  const active = SERVICE_TYPES.includes(service) ? service : "";
  const builders = active ? all.filter((b) => b.profile.services?.includes(active)) : all;

  return (
    <>
      <PageHeader
        eyebrow="Builders & services"
        title="Builders, contractors & property experts"
        text="See each company's experience and real project photos, then contact them directly."
        image={IMAGES.buildersSite}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup?role=builder" className="btn btn-light">
            List your company free
          </Link>
        </div>
      </PageHeader>

      <section className="page pb-20 pt-10 sm:pb-28">
        <nav aria-label="Service" className="-mx-1 flex gap-2 overflow-x-auto border-b border-line px-1 pb-6">
          {[{ label: "All", value: "" }, ...SERVICE_TYPES.map((s) => ({ label: s, value: s }))].map((s) => (
            <Link
              key={s.label}
              href={s.value ? `/builders?service=${encodeURIComponent(s.value)}` : "/builders"}
              aria-current={active === s.value ? "page" : undefined}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                active === s.value ? "border-forest bg-forest text-white" : "border-line bg-white text-slate hover:border-moss"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </nav>

        <div className="mt-10">
          {builders.length === 0 ? (
            <EmptyState
              icon={Building2}
              title={active ? `No ${active.toLowerCase()} listed yet` : "No companies listed yet"}
              text="Builders and service companies appear here with their experience and project photos once they set up their profile."
              action={{ label: "Join as builder / service", href: "/signup?role=builder" }}
              secondary={active ? { label: "See all companies", href: "/builders" } : undefined}
            />
          ) : (
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2">
              {builders.map(({ profile, projects }, i) => {
                const cover = projects.find((p) => p.images[0]);
                return (
                  <Link
                    key={profile.userId}
                    href={`/builders/${profile.userId}`}
                    className="group block"
                    data-reveal
                    style={{ "--reveal-delay": `${(i % 2) * 90}ms` } as React.CSSProperties}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] bg-sage-soft">
                      {cover ? (
                        <Image
                          src={uploadUrl(cover.images[0])}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-moss">
                          <Building2 size={48} strokeWidth={1.2} />
                        </span>
                      )}
                      <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink transition-colors group-hover:bg-forest group-hover:text-white">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>
                    <div className="flex items-start gap-4 px-1 pt-5">
                      <BuilderLogo logo={profile.logo} size={52} />
                      <div className="min-w-0">
                        <h2 className="flex items-center gap-1.5 font-body text-xl font-semibold text-ink group-hover:text-forest">
                          <span className="truncate">{profile.companyName}</span>
                          {profile.verified && <BadgeCheck size={18} className="shrink-0 text-moss" aria-label="Verified" />}
                        </h2>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                          <span className="flex items-center gap-1">
                            <MapPin size={13} className="text-moss" /> {profile.city}
                          </span>
                          <span>{profile.experienceYears} yrs experience</span>
                          <span>
                            {projects.length} project{projects.length === 1 ? "" : "s"}
                          </span>
                        </p>
                        {profile.services && profile.services.length > 0 && (
                          <p className="mt-3 flex flex-wrap gap-1.5">
                            {profile.services.slice(0, 3).map((s) => (
                              <span key={s} className="rounded-full bg-sage-soft px-2.5 py-0.5 text-xs text-forest">
                                {s}
                              </span>
                            ))}
                            {profile.services.length > 3 && (
                              <span className="px-1 text-xs text-muted">+{profile.services.length - 3} more</span>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
