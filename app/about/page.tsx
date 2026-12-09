import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, ShieldCheck, Target } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionHeading from "@/components/SectionHeading";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "About us",
  description: "50 Bigha helps people buy, sell, rent and build property in Raipur from one trusted platform.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Verification first",
    text: "Owner, price, location and photos are checked before any listing goes live. Fake listings are removed.",
  },
  {
    icon: Target,
    title: "One platform",
    text: "Buy, sell, rent and connect with builders and property professionals in one place.",
  },
  {
    icon: Compass,
    title: "Local expertise",
    text: "We start in Raipur, Chhattisgarh, and grow city by city with the same standard.",
  },
];

const categories = [
  { title: "Land & Plots", items: "Residential plots, farm, agriculture and industrial land", href: "/land", image: IMAGES.landCrop },
  { title: "Houses & Properties", items: "Houses, apartments and villas to buy", href: "/buy", image: IMAGES.houseModern },
  { title: "Rental Properties", items: "Family homes, rooms, PG and co-living", href: "/rent", image: IMAGES.rentalApartment },
  { title: "Builders & Services", items: "Builders, contractors, architects and more", href: "/builders", image: IMAGES.buildersPlan },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About 50 Bigha"
        title="Building trust, creating futures"
        text="50 Bigha helps people buy, sell, rent and build property from one trusted platform."
        image={IMAGES.interiorWide}
      />

      <section className="section page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow="Our story" title="Property, made simple and honest" />
          <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-slate" data-reveal>
            <p>
              Buying land, a home or a room in India often means juggling brokers, unclear prices and
              photos that don&apos;t match the property. We started 50 Bigha in Raipur to change that.
            </p>
            <p>
              <strong className="font-semibold text-ink">Our mission</strong> is to help people buy, sell,
              rent and build property from one platform — with honest listings from real owners, sellers
              and builders.
            </p>
            <p>
              <strong className="font-semibold text-ink">Our vision</strong>{" "}
              is to become India&apos;s trusted real estate ecosystem, starting in Raipur, Chhattisgarh.
            </p>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]" data-reveal>
          <Image src={IMAGES.heroVilla} alt="Modern villa with a garden and pool" fill placeholder="blur" sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section className="section bg-sand">
        <div className="page">
          <SectionHeading eyebrow="What we stand for" title="Our values" align="center" />
          <div className="mt-14 grid gap-10 sm:grid-cols-3">
            {values.map((v, i) => (
              <div key={v.title} className="border-t border-ink/80 pt-6" data-reveal style={{ "--reveal-delay": `${i * 90}ms` } as React.CSSProperties}>
                <v.icon className="text-moss" size={26} strokeWidth={1.5} />
                <h3 className="mt-4 text-lg text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section page">
        <SectionHeading eyebrow="What you'll find" title="Four ways we can help" align="center" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.title} href={c.href} className="group block" data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
                <Image src={c.image} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
              </div>
              <h3 className="mt-4 flex items-center justify-between text-lg text-ink group-hover:text-forest">
                {c.title} <ArrowUpRight size={17} />
              </h3>
              <p className="mt-1 text-sm text-muted">{c.items}</p>
            </Link>
          ))}
        </div>
        <div className="mt-14 flex flex-wrap justify-center gap-3">
          <Link href="/properties" className="btn btn-primary">
            Explore properties
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Contact us
          </Link>
        </div>
      </section>
    </>
  );
}
