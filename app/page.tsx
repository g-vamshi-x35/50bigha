import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Handshake,
  Home as HomeIcon,
  KeyRound,
  LandPlot,
  MapPin,
  ShieldCheck,
  Store,
  UserPlus,
  Camera,
  BadgeCheck,
} from "lucide-react";
import SearchBar from "@/components/SearchBar";
import PropertyCard from "@/components/PropertyCard";
import EmptyState from "@/components/EmptyState";
import { getPublicBuilders, getPublicProperties } from "@/lib/queries";
import { uploadUrl } from "@/lib/constants";

const browse = [
  { icon: HomeIcon, label: "Homes to buy", text: "Houses, apartments & villas", href: "/properties?purpose=sale&category=residential" },
  { icon: KeyRound, label: "Homes to rent", text: "Rooms, PG & family homes", href: "/rent" },
  { icon: LandPlot, label: "Plots & land", text: "Plots, farm & agriculture land", href: "/properties?category=land" },
  { icon: Store, label: "Commercial", text: "Shops, offices & industrial", href: "/properties?category=Commercial" },
];

const values = [
  { icon: ShieldCheck, title: "Checked before it's live", text: "Our team reviews every listing — owner, price, location and photos — before anyone can see it." },
  { icon: MapPin, title: "Local to Raipur", text: "Starting in Raipur, Chhattisgarh, with people who know the localities, prices and paperwork." },
  { icon: Handshake, title: "Talk directly", text: "Enquiries go straight to the owner or builder. No middlemen, and listing is free." },
];

const steps = [
  { icon: UserPlus, title: "Create a free account", text: "Pick Owner, Seller, Buyer or Builder." },
  { icon: Camera, title: "Add details & photos", text: "Price, area, location and up to 10 photos." },
  { icon: BadgeCheck, title: "We verify, it goes live", text: "Buyers enquire and you reply directly." },
];

export default async function HomePage() {
  const [latest, builders] = await Promise.all([getPublicProperties(), getPublicBuilders()]);
  const featuredBuilders = builders.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="pattern-dark text-white">
        <div className="page pb-16 pt-14 sm:pb-24 sm:pt-20">
          <p className="eyebrow text-gold">Find • Build • Rent • Invest</p>
          <h1 className="mt-3 max-w-3xl text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Find your dream property in Raipur
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/70 sm:text-lg">
            Buy, sell and rent verified homes, plots and land — listed by real owners and builders,
            checked by our team.
          </p>
          <div className="mt-8 max-w-4xl text-ink">
            <SearchBar />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/buy" className="btn btn-primary">
              Explore properties
            </Link>
            <Link href="/sell" className="btn border-white/25 text-white hover:border-gold hover:text-gold">
              List your property free
            </Link>
          </div>
        </div>
      </section>

      {/* Value strip */}
      <section className="page -mt-8 sm:-mt-10">
        <div className="card grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {values.map((v) => (
            <div key={v.title} className="p-6 text-center">
              <v.icon className="mx-auto text-gold" size={28} strokeWidth={1.6} />
              <h3 className="mt-3 font-body text-sm font-semibold uppercase tracking-wider text-ink">{v.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by type */}
      <section className="page py-16 sm:py-20">
        <p className="eyebrow">Browse</p>
        <h2 className="mt-2 text-4xl text-ink sm:text-5xl">What are you looking for?</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {browse.map((b) => (
            <Link key={b.label} href={b.href} className="card group flex items-start gap-4 p-5 transition-colors hover:border-gold">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-gold">
                <b.icon size={22} strokeWidth={1.75} />
              </span>
              <span>
                <span className="flex items-center gap-1 font-semibold text-ink">
                  {b.label}
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-0.5 block text-sm text-muted">{b.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest listings */}
      <section className="page pb-16 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Latest listings</p>
            <h2 className="mt-2 text-4xl text-ink sm:text-5xl">Newly listed properties</h2>
          </div>
          {latest.length > 0 && (
            <Link href="/properties" className="btn btn-outline">
              View all {latest.length}
            </Link>
          )}
        </div>
        <div className="mt-8">
          {latest.length === 0 ? (
            <EmptyState
              icon={HomeIcon}
              title="Be the first to list a property"
              text="Verified listings from owners and sellers will appear here, with their photos, as soon as our team approves them."
              action={{ label: "List your property", href: "/sell" }}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latest.slice(0, 6).map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 sm:py-20">
        <div className="page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">For owners & sellers</p>
            <h2 className="mt-2 text-4xl text-ink sm:text-5xl">List your property in three steps</h2>
            <p className="mt-4 max-w-md text-muted">
              Listing is free. Your photos and details appear on 50 Bigha as soon as our team has
              checked them.
            </p>
            <Link href="/sell" className="btn btn-dark mt-6">
              Start listing
            </Link>
          </div>
          <ol className="space-y-4">
            {steps.map((s, i) => (
              <li key={s.title} className="card flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-gold text-lg font-bold text-gold-dark">
                  {i + 1}
                </span>
                <span>
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    <s.icon size={16} className="text-gold" /> {s.title}
                  </span>
                  <span className="text-sm text-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Builders */}
      {featuredBuilders.length > 0 && (
        <section className="page py-16 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Builders</p>
              <h2 className="mt-2 text-4xl text-ink sm:text-5xl">Builders on 50 Bigha</h2>
            </div>
            <Link href="/builders" className="btn btn-outline">
              All builders
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredBuilders.map(({ profile, projects }) => (
              <Link key={profile.userId} href={`/builders/${profile.userId}`} className="card flex items-center gap-4 p-5 hover:border-gold">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy text-gold">
                  {profile.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- builder-uploaded logo
                    <img src={uploadUrl(profile.logo)} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Building2 size={24} />
                  )}
                </span>
                <span>
                  <span className="block font-semibold text-ink">{profile.companyName}</span>
                  <span className="text-sm text-muted">
                    {profile.experienceYears} yrs experience · {projects.length} project{projects.length === 1 ? "" : "s"}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="page pb-20">
        <div className="pattern-dark rounded-[20px] px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-4xl sm:text-5xl">Have a property to sell or rent?</h2>
          <p className="mx-auto mt-3 max-w-lg text-white/70">
            Create a free account and reach buyers and tenants in Raipur.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn btn-primary">
              Create free account
            </Link>
            <Link href="/contact" className="btn border-white/25 text-white hover:border-gold hover:text-gold">
              Talk to our team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
