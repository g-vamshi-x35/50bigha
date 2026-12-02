import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Camera, Check, ClipboardList, MessageSquare, UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionHeading from "@/components/SectionHeading";
import { getCurrentUser } from "@/lib/auth";
import { LISTER_ROLES } from "@/lib/constants";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "List your property free",
  description: "Sell or rent out your house, flat, plot or land in Raipur. Listing on 50 Bigha is free.",
};

const steps = [
  { icon: UserPlus, title: "Create a free account", text: "Choose Owner if it's your property, or Seller if you manage it for someone." },
  { icon: ClipboardList, title: "Add the details", text: "Price, area, type, location, bedrooms, facing and amenities." },
  { icon: Camera, title: "Upload photos", text: "Up to 10 real photos — front, rooms, kitchen, bathroom and road." },
  { icon: BadgeCheck, title: "We check it", text: "Our team verifies the listing, usually within 2–3 working days." },
  { icon: MessageSquare, title: "Get enquiries", text: "Buyers and tenants message you; replies are in your dashboard." },
];

const rules = [
  "Only list property you own or are authorised to sell or rent out.",
  "Use real photos of the actual property.",
  "Give the correct price, area and location.",
  "Fake or misleading listings are removed.",
];

export default async function SellPage() {
  const user = await getCurrentUser();
  const canList = !!user && LISTER_ROLES.includes(user.role);

  return (
    <>
      <PageHeader
        eyebrow="Sell or rent out"
        title="List your property — free"
        text="Reach buyers and tenants across Raipur. Your listing goes live with your photos as soon as our team has checked it."
        image={IMAGES.housePool}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          {canList ? (
            <Link href="/dashboard/listings/new" className="btn btn-light">
              Add a property
            </Link>
          ) : user ? (
            <p className="max-w-xl rounded-2xl border border-white/20 bg-white/10 p-4 text-sm text-white/85 backdrop-blur-sm">
              You&apos;re signed in with a {user.role} account, which can&apos;t add property listings. To list a
              property, create a separate Owner or Seller account.
            </p>
          ) : (
            <>
              <Link href="/signup?role=owner" className="btn btn-light">
                I&apos;m the owner
              </Link>
              <Link href="/signup?role=seller" className="btn btn-ghost-light">
                I&apos;m a seller / agent
              </Link>
            </>
          )}
        </div>
        {!user && (
          <p className="mt-5 text-sm text-white/75">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-white underline underline-offset-4">
              Sign in
            </Link>
          </p>
        )}
      </PageHeader>

      <section className="section page">
        <SectionHeading eyebrow="How it works" title="Five simple steps" align="center" />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-ink/80 pt-6" data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}>
              <span className="text-4xl font-extralight tracking-tight text-moss">0{i + 1}</span>
              <h3 className="mt-4 flex items-center gap-2 text-base text-ink">
                <s.icon size={17} className="text-moss" /> {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section bg-sand">
        <div className="page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]" data-reveal>
            <Image src={IMAGES.houseModern} alt="Modern two-storey house" fill placeholder="blur" sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHeading eyebrow="Our listing rules" title="Honest listings, every time" />
            <ul className="mt-8 space-y-4" data-reveal>
              {rules.map((r) => (
                <li key={r} className="flex items-start gap-3 text-slate">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                    <Check size={14} />
                  </span>
                  {r}
                </li>
              ))}
            </ul>
            <div className="mt-10 rounded-[var(--radius-card)] border border-line bg-white p-6" data-reveal>
              <h3 className="text-lg text-ink">Are you a builder or service provider?</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Builders, contractors, architects and interior designers get a company page with
                their experience, services and project photos.
              </p>
              <Link href="/signup?role=builder" className="link-arrow mt-4">
                Join as builder / service
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
