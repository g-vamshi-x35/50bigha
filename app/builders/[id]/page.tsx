import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Building2, Globe, Mail, MapPin, Phone } from "lucide-react";
import BuilderLogo from "@/components/BuilderLogo";
import EnquiryForm from "@/components/EnquiryForm";
import EmptyState from "@/components/EmptyState";
import { getCurrentUser } from "@/lib/auth";
import { liveDb, newestFirst } from "@/lib/queries";
import { STAGE_LABELS, uploadUrl } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

async function load(id: string) {
  const db = await liveDb();
  const profile = db.builderProfiles.find((b) => b.userId === id);
  if (!profile) return null;
  const projects = db.projects.filter((p) => p.builderId === id && p.status === "approved").sort(newestFirst);
  return { profile, projects };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const data = await load((await params).id);
  return data ? { title: data.profile.companyName, description: data.profile.about.slice(0, 155) } : {};
}

export default async function BuilderPage({ params }: Params) {
  const { id } = await params;
  const [data, user] = await Promise.all([load(id), getCurrentUser()]);
  if (!data) notFound();
  const { profile, projects } = data;
  const isSelf = user?.id === profile.userId;

  return (
    <>
      <section className="pattern-dark text-white">
        <div className="page flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:py-16">
          <BuilderLogo logo={profile.logo} size={96} />
          <div>
            <p className="eyebrow text-gold">Builder</p>
            <h1 className="mt-1 flex flex-wrap items-center gap-2 text-4xl sm:text-5xl">
              {profile.companyName}
              {profile.verified && (
                <span className="inline-flex items-center gap-1 rounded-md bg-gold/15 px-2 py-1 font-body text-xs font-semibold uppercase tracking-wider text-gold">
                  <BadgeCheck size={14} /> Verified
                </span>
              )}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/70">
              <span className="flex items-center gap-1">
                <MapPin size={14} className="text-gold" /> {profile.city}
              </span>
              <span>{profile.experienceYears} years of experience</span>
              <span>
                {projects.length} project{projects.length === 1 ? "" : "s"}
              </span>
            </p>
          </div>
        </div>
      </section>

      <div className="page grid gap-8 py-10 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0 space-y-8">
          <section className="card p-6">
            <h2 className="text-2xl text-ink">About {profile.companyName}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate">{profile.about}</p>
          </section>

          <section>
            <h2 className="text-3xl text-ink">Projects</h2>
            <div className="mt-5 space-y-6">
              {projects.length === 0 ? (
                <EmptyState icon={Building2} title="No projects yet" text="This builder hasn't published any projects yet." />
              ) : (
                projects.map((pr) => (
                  <article key={pr.id} className="card overflow-hidden">
                    <div className={`grid gap-1 bg-line ${pr.images.length === 1 ? "grid-cols-1" : pr.images.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`}>
                      {pr.images.slice(0, 3).map((img, i) => (
                        // eslint-disable-next-line @next/next/no-img-element -- builder-uploaded project photo
                        <img
                          key={img}
                          src={uploadUrl(img)}
                          alt={`${pr.title} photo ${i + 1}`}
                          loading="lazy"
                          className={`h-full w-full object-cover ${pr.images.length === 1 ? "aspect-[16/7]" : "aspect-[4/3]"} ${i === 0 && pr.images.length >= 3 ? "col-span-2 sm:col-span-1" : ""}`}
                        />
                      ))}
                    </div>
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold">
                          {STAGE_LABELS[pr.stage]}
                        </span>
                        {pr.completionYear && <span className="text-xs text-muted">Completion {pr.completionYear}</span>}
                      </div>
                      <h3 className="mt-2 text-2xl text-ink">{pr.title}</h3>
                      <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                        <MapPin size={13} className="text-gold" /> {pr.location}
                        {pr.priceRange && <span className="ml-3 font-semibold text-gold-dark">{pr.priceRange}</span>}
                      </p>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate">{pr.description}</p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-3 p-6 text-sm">
            <h2 className="text-2xl text-ink">Contact</h2>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-slate hover:text-gold-dark">
              <Phone size={15} className="text-gold" /> {profile.phone}
            </a>
            <a href={`mailto:${profile.email}`} className="flex items-center gap-2 text-slate hover:text-gold-dark">
              <Mail size={15} className="text-gold" /> {profile.email}
            </a>
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center gap-2 text-slate hover:text-gold-dark">
                <Globe size={15} className="text-gold" /> {profile.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>
          {!isSelf && (
            <div className="card p-6">
              <h2 className="text-2xl text-ink">Message this builder</h2>
              <div className="mt-4">
                <EnquiryForm
                  builderId={profile.userId}
                  defaults={user ? { name: user.name, email: user.email, phone: user.phone } : undefined}
                  defaultMessage={`Hi, I'd like to know more about your projects.`}
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
