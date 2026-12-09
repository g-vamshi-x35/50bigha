import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Camera,
  Handshake,
  Home as HomeIcon,
  MapPin,
  MessageSquare,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import SearchBar from "@/components/SearchBar";
import PropertyCard from "@/components/PropertyCard";
import EmptyState from "@/components/EmptyState";
import SectionHeading from "@/components/SectionHeading";
import BuilderLogo from "@/components/BuilderLogo";
import { getLocalityCounts, getPublicBuilders, getPublicProperties } from "@/lib/queries";
import { categoriesFor, POPULAR_LOCALITIES, SERVICE_TYPES } from "@/lib/constants";
import { IMAGES } from "@/lib/images";
import type { Property } from "@/types";

const delay = (i: number, step = 90) => ({ "--reveal-delay": `${i * step}ms` }) as React.CSSProperties;

const inGroup = (list: Property[], key: string) => {
  const cats = categoriesFor(key) ?? [];
  return list.filter((p) => cats.includes(p.category));
};

const reasons = [
  {
    icon: ShieldCheck,
    title: "Checked before it's live",
    text: "Our team reviews the owner, price, location and photos of every listing before anyone can see it.",
  },
  {
    icon: Handshake,
    title: "Talk directly",
    text: "Enquiries go straight to the owner, seller or builder. No middlemen, and listing is free.",
  },
  {
    icon: MapPin,
    title: "Local to Raipur",
    text: "People who know the localities, prices, approvals and paperwork of Chhattisgarh.",
  },
  {
    icon: Building2,
    title: "Everything in one place",
    text: "Land, homes, rentals and the builders and professionals you need to build on it.",
  },
];

const steps = [
  { icon: UserPlus, title: "Create a free account", text: "Choose Buyer, Seller or Builder / Services." },
  { icon: Camera, title: "Add details & photos", text: "Price, area, location and up to 10 real photos." },
  { icon: BadgeCheck, title: "We verify it", text: "Our team checks the listing, usually within 2–3 working days." },
  { icon: MessageSquare, title: "Get enquiries", text: "Buyers and tenants contact you directly from your listing." },
];

export default async function HomePage() {
  const [all, builders, localities] = await Promise.all([getPublicProperties(), getPublicBuilders(), getLocalityCounts()]);
  const rentals = all.filter((p) => p.purpose === "rent");
  const land = inGroup(all, "land");
  const homesForSale = inGroup(all, "homes").filter((p) => p.purpose === "sale");

  const categories = [
    {
      title: "Land & Plots",
      text: "Residential plots, farm, agriculture & industrial land",
      href: "/land",
      image: IMAGES.landField,
      count: land.length,
      unit: "listing",
    },
    {
      title: "Houses & Properties",
      text: "Houses, flats and villas to buy or sell",
      href: "/buy",
      image: IMAGES.houseModern,
      count: homesForSale.length,
      unit: "home",
    },
    {
      title: "Rental Properties",
      text: "Family homes, rooms, PG and co-living",
      href: "/rent",
      image: IMAGES.rentalLiving,
      count: rentals.length,
      unit: "rental",
    },
    {
      title: "Builders & Services",
      text: "Builders, contractors, architects & more",
      href: "/builders",
      image: IMAGES.buildersSite,
      count: builders.length,
      unit: "company",
      plural: "companies",
    },
  ];

  const rentalTypes = [
    { title: "Family homes", text: "Houses & flats for rent", href: "/rent?category=homes", image: IMAGES.rentalApartment, count: inGroup(rentals, "homes").length },
    { title: "Rooms & PG", text: "Single rooms and paying guest", href: "/rent?category=rooms", image: IMAGES.pgRoom, count: rentals.filter((p) => p.category === "Room" || p.category === "PG").length },
    { title: "Co-living", text: "Shared, furnished living", href: "/rent?category=Co-living", image: IMAGES.rentalRoom, count: rentals.filter((p) => p.category === "Co-living").length },
  ];

  // Localities with live listings first, then well-known areas to search.
  const listed = new Set(localities.map((l) => l.locality.toLowerCase()));
  const places = [
    ...localities.slice(0, 8),
    ...POPULAR_LOCALITIES.filter((l) => !listed.has(l.toLowerCase())).map((locality) => ({ locality, count: 0 })),
  ].slice(0, 8);

  return (
    <>
      {/* 1–2. Hero with search */}
      <section className="photo-overlay relative isolate flex min-h-[640px] items-center overflow-hidden bg-forest-dark text-white sm:min-h-[100svh]">
        <Image
          src={IMAGES.heroVilla}
          alt=""
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="hero-zoom -z-10 object-cover"
        />
        <div className="page relative z-10 pb-16 pt-32 text-center">
          <p className="rise eyebrow text-white/85">
            Raipur · Chhattisgarh
          </p>
          <h1 className="rise hero-title mx-auto mt-5 text-[40px] sm:text-[min(5.6vw,82px)]" style={delay(1)}>
            {/* Two lines from tablet width up; phones wrap naturally. */}
            <span className="sm:block sm:whitespace-nowrap">Find land, homes &amp;</span>{" "}
            <span className="sm:block sm:whitespace-nowrap">the people who build them</span>
          </h1>
          <p className="rise mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg" style={delay(2)}>
            Verified plots, houses, rentals and trusted builders — listed by real owners, checked by
            our team.
          </p>
          <div className="rise mx-auto mt-14 max-w-3xl sm:mt-16" style={delay(3)}>
            <SearchBar compact />
          </div>
          <div className="rise mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/75" style={delay(4)}>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} /> Every listing verified
            </span>
            <span className="flex items-center gap-1.5">
              <Handshake size={15} /> Free to list
            </span>
            <span className="flex items-center gap-1.5">
              <MessageSquare size={15} /> Talk to owners directly
            </span>
          </div>
        </div>
      </section>

      {/* 3. Four main categories */}
      <section className="section page">
        <SectionHeading eyebrow="How can we help?" title="What are you looking for?" align="center" />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link
              key={c.title}
              href={c.href}
              data-reveal
              style={delay(i)}
              className="photo-overlay group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-forest-dark p-6 text-white sm:aspect-[4/5] lg:aspect-[3/4.4]"
            >
              <Image
                src={c.image}
                alt=""
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="relative z-10">
                {c.count > 0 && (
                  <span className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                    {c.count} {c.count === 1 ? c.unit : c.plural ?? `${c.unit}s`}
                  </span>
                )}
                <span className="flex items-end justify-between gap-3">
                  <span>
                    <span className="block font-display text-3xl leading-tight sm:text-[34px]">{c.title}</span>
                    <span className="mt-2 block text-sm text-white/75">{c.text}</span>
                  </span>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 transition-colors group-hover:bg-white group-hover:text-ink">
                    <ArrowUpRight size={17} />
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Featured properties */}
      <section className="section border-t border-line bg-white">
        <div className="page">
          <SectionHeading
            eyebrow="Handpicked for you"
            title="Featured properties"
            text="The newest verified listings from owners and sellers."
            action={
              all.length > 0 && (
                <Link href="/properties" className="link-arrow">
                  View all {all.length} <ArrowRight size={15} />
                </Link>
              )
            }
          />
          <div className="mt-12">
            {all.length === 0 ? (
              <EmptyState
                icon={HomeIcon}
                title="Be the first to list a property"
                text="Verified listings from owners and sellers appear here, with their photos, as soon as our team approves them."
                action={{ label: "List your property", href: "/sell" }}
                secondary={{ label: "Create a free account", href: "/signup" }}
              />
            ) : (
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {all.slice(0, 6).map((p, i) => (
                  <div key={p.id} data-reveal style={delay(i % 3)}>
                    <PropertyCard property={p} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. Explore by location */}
      <section className="section page grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-sand" data-reveal>
          <Image src={IMAGES.apartmentTower} alt="Apartment building against a blue sky" fill placeholder="blur" sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
        <div>
          <SectionHeading
            eyebrow="Explore by location"
            title="Find property near you"
            text="Search the localities buyers and tenants ask about most — from Shankar Nagar to Naya Raipur."
          />
          <ul className="mt-10 border-t border-line" data-reveal>
            {places.map((l) => (
              <li key={l.locality}>
                <Link
                  href={`/properties?q=${encodeURIComponent(l.locality)}`}
                  className="group flex items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:text-forest"
                >
                  <span className="flex items-center gap-3 text-lg">
                    <MapPin size={17} className="text-moss" /> {l.locality}
                  </span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    {l.count > 0 ? `${l.count} listing${l.count === 1 ? "" : "s"}` : "Search"}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Rentals & PG */}
      <section className="section bg-sand">
        <div className="page">
          <SectionHeading
            eyebrow="Rentals, PG & co-living"
            title="A place to stay, sorted"
            text="Moving to Raipur for work or study? Find family homes, single rooms, PG and co-living spaces from verified owners."
            action={
              <Link href="/rent" className="link-arrow">
                All rentals <ArrowRight size={15} />
              </Link>
            }
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {rentalTypes.map((r, i) => (
              <Link key={r.title} href={r.href} className="group block" data-reveal style={delay(i)}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-line">
                  <Image src={r.image} alt="" fill placeholder="blur" sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4 px-1">
                  <div>
                    <h3 className="text-xl text-ink group-hover:text-forest">{r.title}</h3>
                    <p className="mt-1 text-sm text-muted">{r.text}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-line bg-white px-3 py-1 text-xs text-slate">
                    {r.count > 0 ? `${r.count} available` : "Coming soon"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Builders & services */}
      <section className="section page grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Builders & construction services"
            title="Build with people you can trust"
            text="See each company's experience and real project photos, then contact them directly."
          />
          <ul className="mt-8 flex flex-wrap gap-2" data-reveal>
            {SERVICE_TYPES.map((s) => (
              <li key={s}>
                <Link
                  href={`/builders?service=${encodeURIComponent(s)}`}
                  className="inline-block rounded-full border border-line bg-white px-4 py-2 text-sm text-slate transition-colors hover:border-moss hover:text-forest"
                >
                  {s}
                </Link>
              </li>
            ))}
          </ul>

          {builders.length > 0 ? (
            <ul className="mt-10 divide-y divide-line border-y border-line" data-reveal>
              {builders.slice(0, 3).map(({ profile, projects }) => (
                <li key={profile.userId}>
                  <Link href={`/builders/${profile.userId}`} className="group flex items-center gap-4 py-4">
                    <BuilderLogo logo={profile.logo} size={52} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 font-semibold text-ink group-hover:text-forest">
                        <span className="truncate">{profile.companyName}</span>
                        {profile.verified && <BadgeCheck size={16} className="shrink-0 text-moss" aria-label="Verified" />}
                      </span>
                      <span className="text-sm text-muted">
                        {profile.experienceYears} yrs experience · {projects.length} project{projects.length === 1 ? "" : "s"}
                      </span>
                    </span>
                    <ArrowRight size={16} className="text-muted transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 rounded-[var(--radius-card)] border border-dashed border-moss/40 bg-white/60 p-5 text-sm text-muted" data-reveal>
              Builder and service companies appear here with their experience and project photos as
              soon as they set up their profile.
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3" data-reveal>
            <Link href="/builders" className="btn btn-primary">
              Find builders &amp; services
            </Link>
            <Link href="/signup?role=builder" className="btn btn-outline">
              List your company
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 self-start" data-reveal style={delay(1)}>
          <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-[var(--radius-card)]">
            <Image src={IMAGES.buildersTeam} alt="Construction team on a building site" fill placeholder="blur" sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)]">
            <Image src={IMAGES.buildersPlan} alt="Architect drawing building plans" fill placeholder="blur" sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)]">
            <Image src={IMAGES.buildersSite} alt="Workers on a construction site" fill placeholder="blur" sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* 8. Why choose 50 Bigha */}
      <section className="photo-overlay relative isolate overflow-hidden bg-forest-dark text-white">
        <Image src={IMAGES.interiorWide} alt="" fill placeholder="blur" sizes="100vw" className="-z-10 object-cover" />
        <div className="section page relative z-10">
          <SectionHeading eyebrow="Why choose us?" title="More than a property listing" align="center" light />
          <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r, i) => (
              <div key={r.title} className="bg-forest-dark/55 p-7 backdrop-blur-sm" data-reveal style={delay(i)}>
                <r.icon size={26} strokeWidth={1.5} className="text-sage" />
                <h3 className="mt-5 text-lg">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. How it works */}
      <section className="section page">
        <SectionHeading
          eyebrow="Simple steps"
          title="How it works"
          text="Listing is free. Your photos and details go live as soon as our team has checked them."
          align="center"
        />
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-ink/80 pt-6" data-reveal style={delay(i)}>
              <span className="text-4xl font-extralight tracking-tight text-moss">0{i + 1}</span>
              <h3 className="mt-4 flex items-center gap-2 text-lg text-ink">
                <s.icon size={18} className="text-moss" /> {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 10. CTA */}
      <section className="photo-overlay relative isolate overflow-hidden bg-forest-dark text-white">
        <Image src={IMAGES.ctaHouse} alt="" fill placeholder="blur" sizes="100vw" className="-z-10 object-cover" />
        <div className="page relative z-10 py-28 text-center sm:py-36">
          <p className="eyebrow text-white/85" data-reveal>
            For owners, sellers &amp; service providers
          </p>
          <h2 className="mx-auto mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-7xl" data-reveal style={delay(1)}>
            List your property or services — free
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-white/80" data-reveal style={delay(2)}>
            Reach buyers, tenants and clients across Raipur. Create an account in a minute.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3" data-reveal style={delay(3)}>
            <Link href="/sell" className="btn btn-light">
              List a property
            </Link>
            <Link href="/signup?role=builder" className="btn btn-ghost-light">
              Join as builder / service
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
