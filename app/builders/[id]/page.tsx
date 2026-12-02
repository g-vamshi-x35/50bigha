import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, Building2, CalendarCheck, Globe, Mail, MapPin, Phone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import BuilderLogo from "@/components/BuilderLogo";
import EnquiryForm from "@/components/EnquiryForm";
import EmptyState from "@/components/EmptyState";
import { getCurrentUser } from "@/lib/auth";
import { liveDb, newestFirst } from "@/lib/queries";
import { STAGE_LABELS, uploadUrl } from "@/lib/constants";
import { IMAGES } from "@/lib/images";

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
  const cover = projects.find((p) => p.images[0])?.images[0];
  const services = profile.services ?? [];

  const facts = [
    { label: "Experience", value: `${profile.experienceYears} years` },
    { label: "Projects", value: String(projects.length) },
    { label: "Based in", value: profile.city },
    { label: "Status", value: profile.verified ? "Verified" : "Under review" },
  ];

  return (
    <>
      <PageHeader
        eyebrow={services[0] ?? "Builder & services"}
        title={profile.companyName}
        image={cover ? uploadUrl(cover) : IMAGES.buildersTeam}
      >
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/85">
          <BuilderLogo logo={profile.logo} size={44} />
          <span className="flex items-center gap-1">
            <MapPin size={15} /> {profile.city}
          </span>
          {profile.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 font-semibold backdrop-blur-sm">
              <BadgeCheck size={15} /> Verified by 50 Bigha
            </span>
          )}
        </div>
      </PageHeader>

      <div className="page grid gap-12 py-14 lg:grid-cols-[1.7fr_1fr] lg:py-20">
        <div className="min-w-0 space-y-14">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-white p-5">
                <dt className="text-xs uppercase tracking-wider text-muted">{f.label}</dt>
                <dd className="mt-1 text-lg font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <p className="eyebrow">About</p>
            <h2 className="mt-3 text-4xl text-ink sm:text-5xl">About {profile.companyName}</h2>
            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate">{profile.about}</p>
            {services.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {services.map((s) => (
                  <li key={s} className="rounded-full bg-sage-soft px-3.5 py-1.5 text-sm text-forest">
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <p className="eyebrow">Portfolio</p>
            <h2 className="mt-3 text-4xl text-ink sm:text-5xl">Projects</h2>
            <div className="mt-8 space-y-14">
              {projects.length === 0 ? (
                <EmptyState icon={Building2} title="No projects yet" text="This company hasn't published any projects yet." />
              ) : (
                projects.map((pr) => (
                  <article key={pr.id} data-reveal>
                    <div
                      className={`grid gap-2 overflow-hidden rounded-[var(--radius-card)] ${
                        pr.images.length === 1 ? "grid-cols-1" : pr.images.length === 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"
                      }`}
                    >
                      {pr.images.slice(0, 3).map((img, i) => (
                        <div
                          key={img}
                          className={`relative bg-sand ${pr.images.length === 1 ? "aspect-[16/8]" : "aspect-[4/3]"} ${
                            i === 0 && pr.images.length >= 3 ? "col-span-2 sm:col-span-1" : ""
                          }`}
                        >
                          <Image src={uploadUrl(img)} alt={`${pr.title} photo ${i + 1}`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-forest px-3 py-1 font-semibold text-white">{STAGE_LABELS[pr.stage]}</span>
                      {pr.completionYear && (
                        <span className="flex items-center gap-1 text-muted">
                          <CalendarCheck size={13} /> Completion {pr.completionYear}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-2xl text-ink">{pr.title}</h3>
                    <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} className="text-moss" /> {pr.location}
                      </span>
                      {pr.priceRange && <span className="font-semibold text-ink">{pr.priceRange}</span>}
                    </p>
                    <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-slate">{pr.description}</p>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-4 p-6 text-sm">
            <h2 className="font-body text-lg font-semibold text-ink">Contact</h2>
            <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="btn btn-primary w-full">
              <Phone size={15} /> {profile.phone}
            </a>
            <a href={`mailto:${profile.email}`} className="flex items-center gap-2 break-all text-slate hover:text-forest">
              <Mail size={15} className="shrink-0 text-moss" /> {profile.email}
            </a>
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center gap-2 break-all text-slate hover:text-forest">
                <Globe size={15} className="shrink-0 text-moss" /> {profile.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>
          {!isSelf && (
            <div className="card p-6">
              <h2 className="font-body text-lg font-semibold text-ink">Send a message</h2>
              <p className="mt-1 text-sm text-muted">It goes straight to {profile.companyName}.</p>
              <div className="mt-5">
                <EnquiryForm
                  builderId={profile.userId}
                  defaults={user ? { name: user.name, email: user.email, phone: user.phone } : undefined}
                  defaultMessage="Hi, I'd like to know more about your work."
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
