import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Eye, ShieldCheck, Target } from "lucide-react";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "About us" };

const values = [
  {
    icon: ShieldCheck,
    title: "Verification first",
    text: "Owner, price, location and photos are checked before any listing goes live. Fake listings are removed.",
  },
  {
    icon: Target,
    title: "One platform",
    text: "Buy, sell, rent and connect with builders in one place — no juggling agents and apps.",
  },
  {
    icon: Compass,
    title: "Local expertise",
    text: "We start in Raipur, Chhattisgarh, and grow city by city with the same standard.",
  },
];

const categories = [
  { title: "Residential", items: "House, Apartment, Villa, Room, PG, Plot" },
  { title: "Land", items: "Farm land, Agriculture land, Industrial land" },
  { title: "Commercial", items: "Shops, offices and commercial spaces" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About 50 Bigha"
        title="Building trust, creating futures"
        text="50 Bigha helps people buy, sell, rent and build property from one trusted platform."
      />

      <section className="page grid gap-6 py-14 md:grid-cols-2">
        <div className="card p-7">
          <Target className="text-gold" size={26} strokeWidth={1.6} />
          <h2 className="mt-3 text-3xl text-ink">Our mission</h2>
          <p className="mt-2 leading-relaxed text-slate">
            Help people buy, sell, rent and build property from one platform — with honest
            listings from real owners, sellers and builders.
          </p>
        </div>
        <div className="card p-7">
          <Eye className="text-gold" size={26} strokeWidth={1.6} />
          <h2 className="mt-3 text-3xl text-ink">Our vision</h2>
          <p className="mt-2 leading-relaxed text-slate">
            Become India&apos;s trusted real estate ecosystem, starting in Raipur, Chhattisgarh.
          </p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="page">
          <h2 className="text-4xl text-ink">What we stand for</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="card p-6">
                <v.icon className="text-gold" size={24} strokeWidth={1.6} />
                <h3 className="mt-3 font-body text-base font-semibold text-ink">{v.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page py-14">
        <h2 className="text-4xl text-ink">What you can find on 50 Bigha</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {categories.map((c) => (
            <div key={c.title} className="card border-t-4 border-t-gold p-6">
              <h3 className="text-2xl text-ink">{c.title}</h3>
              <p className="mt-2 text-sm text-muted">{c.items}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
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
