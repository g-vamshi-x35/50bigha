import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, Calendar, Car, Check, ChevronRight, Compass, FileText, MapPin, Phone, Ruler, ShieldCheck, Tag } from "lucide-react";
import Gallery from "@/components/Gallery";
import EnquiryForm from "@/components/EnquiryForm";
import FavoriteButton from "@/components/FavoriteButton";
import PropertyCard from "@/components/PropertyCard";
import StatusBadge from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";
import { categoriesFor, formatDate, formatPrice, PURPOSE_LABELS } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

async function load(id: string) {
  const [db, user] = await Promise.all([liveDb(), getCurrentUser()]);
  const property = db.properties.find((p) => p.id === id);
  if (!property) return null;
  const isOwner = user?.id === property.ownerId;
  const isPublic = property.status === "approved" && !property.closed;
  if (!isPublic && !isOwner && user?.role !== "admin") return null;
  return { db, user, property, isOwner, isPublic };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const data = await load((await params).id);
  return data ? { title: data.property.title, description: data.property.description.slice(0, 155) } : {};
}

export default async function PropertyPage({ params }: Params) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { db, user, property: p, isOwner, isPublic } = data;

  const saved = !!user && db.favorites.some((f) => f.userId === user.id && f.propertyId === p.id);
  const related = db.properties
    .filter((x) => x.id !== p.id && x.status === "approved" && !x.closed && x.category === p.category)
    .slice(0, 3);
  const address = [...new Set([p.locality, p.city, p.district, p.state].filter(Boolean))].join(", ");
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  const section = categoriesFor("land")?.includes(p.category)
    ? { label: "Land & plots", href: "/land" }
    : p.purpose === "rent"
      ? { label: "Rentals", href: "/rent" }
      : { label: "Buy", href: "/buy" };

  const specs = [
    { icon: Ruler, label: "Area", value: `${p.areaSqft.toLocaleString("en-IN")} sq.ft` },
    { icon: Tag, label: "Type", value: p.category },
    p.bedrooms ? { icon: BedDouble, label: "Bedrooms", value: String(p.bedrooms) } : null,
    p.bathrooms ? { icon: Bath, label: "Bathrooms", value: String(p.bathrooms) } : null,
    { icon: Car, label: "Parking", value: p.parking ? "Available" : "No" },
    p.facing ? { icon: Compass, label: "Facing", value: p.facing } : null,
    p.ownership ? { icon: FileText, label: "Ownership", value: p.ownership } : null,
    { icon: Calendar, label: "Listed on", value: formatDate(p.createdAt) },
  ].filter((s) => s !== null);

  return (
    <div className="page pb-20 pt-8 sm:pt-10 lg:pb-28">
      {!isPublic && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <StatusBadge status={p.closed ? "closed" : p.status} />
          {isOwner ? "Only you can see this page until the listing is live." : "Admin preview — not visible to the public."}
          {isOwner && (
            <Link href={`/dashboard/listings/${p.id}/edit`} className="font-semibold underline">
              Edit listing
            </Link>
          )}
        </div>
      )}

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href="/" className="hover:text-forest">
          Home
        </Link>
        <ChevronRight size={14} />
        <Link href={section.href} className="hover:text-forest">
          {section.label}
        </Link>
        <ChevronRight size={14} />
        <span className="text-ink">{p.category}</span>
      </nav>

      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="eyebrow">
            {PURPOSE_LABELS[p.purpose]} · {p.category}
          </p>
          <h1 className="mt-3 font-body text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">{p.title}</h1>
          <p className="mt-3 flex items-start gap-1.5 text-muted">
            <MapPin size={17} className="mt-0.5 shrink-0 text-moss" /> {address}
          </p>
        </div>
        <div className="shrink-0 md:text-right">
          <p className="text-xs uppercase tracking-wider text-muted">{p.purpose === "rent" ? "Rent" : "Price"}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{formatPrice(p.price, p.purpose)}</p>
          {p.purpose === "sale" && p.areaSqft > 0 && (
            <p className="mt-1 text-sm text-muted">
              ≈ ₹{Math.round(p.price / p.areaSqft).toLocaleString("en-IN")} per sq.ft
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-12">
        <div className="min-w-0 space-y-12">
          <Gallery images={p.images} title={p.title} />

          <section>
            <h2 className="text-3xl text-ink sm:text-4xl">Key details</h2>
            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-4">
              {specs.map((s) => (
                <div key={s.label} className="bg-white p-5">
                  <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                    <s.icon size={14} className="text-moss" /> {s.label}
                  </dt>
                  <dd className="mt-1.5 font-semibold text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h2 className="text-3xl text-ink sm:text-4xl">About this property</h2>
            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate">{p.description}</p>
            {p.amenities.length > 0 && (
              <>
                <h3 className="mt-8 text-base text-ink">Amenities</h3>
                <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {p.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2.5 text-sm text-slate">
                      <Check size={16} className="shrink-0 text-moss" /> {a}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-sand p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-3xl text-ink">Location</h2>
              <p className="mt-1 text-muted">{address}</p>
            </div>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <MapPin size={15} /> Open in Google Maps
            </a>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs uppercase tracking-wider text-muted">Listed by</p>
            <p className="mt-1 text-lg font-semibold text-ink">{p.contactName}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck size={14} className="text-moss" /> Listing checked by 50 Bigha
            </p>
            {user ? (
              <a href={`tel:${p.contactPhone.replace(/\s/g, "")}`} className="btn btn-primary mt-5 w-full">
                <Phone size={15} /> {p.contactPhone}
              </a>
            ) : (
              <Link href="/login" className="btn btn-primary mt-5 w-full">
                <Phone size={15} /> Sign in to see phone number
              </Link>
            )}
            {isPublic && !isOwner && (
              <div className="mt-3">
                <FavoriteButton propertyId={p.id} initialSaved={saved} signedIn={!!user} />
              </div>
            )}
          </div>

          {isPublic && !isOwner && (
            <div className="card p-6">
              <h2 className="font-body text-lg font-semibold text-ink">Send an enquiry</h2>
              <p className="mt-1 text-sm text-muted">Your message goes directly to the lister.</p>
              <div className="mt-5">
                <EnquiryForm
                  propertyId={p.id}
                  defaults={user ? { name: user.name, email: user.email, phone: user.phone } : undefined}
                  defaultMessage={`Hi, I'm interested in "${p.title}". Is it still available?`}
                />
              </div>
            </div>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-14 lg:mt-28">
          <p className="eyebrow">You may also like</p>
          <h2 className="mt-3 text-4xl text-ink sm:text-5xl">More {p.category.toLowerCase()} listings</h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <PropertyCard key={r.id} property={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
