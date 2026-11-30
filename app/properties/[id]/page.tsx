import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, Calendar, Car, Compass, FileText, MapPin, Phone, Ruler, Tag } from "lucide-react";
import Gallery from "@/components/Gallery";
import EnquiryForm from "@/components/EnquiryForm";
import FavoriteButton from "@/components/FavoriteButton";
import PropertyCard from "@/components/PropertyCard";
import StatusBadge from "@/components/StatusBadge";
import { getCurrentUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";
import { formatDate, formatPrice, PURPOSE_LABELS } from "@/lib/constants";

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

  const specs = [
    { icon: Ruler, label: "Area", value: `${p.areaSqft.toLocaleString("en-IN")} sqft` },
    { icon: Tag, label: "Type", value: p.category },
    p.bedrooms ? { icon: BedDouble, label: "Bedrooms", value: String(p.bedrooms) } : null,
    p.bathrooms ? { icon: Bath, label: "Bathrooms", value: String(p.bathrooms) } : null,
    { icon: Car, label: "Parking", value: p.parking ? "Available" : "No" },
    p.facing ? { icon: Compass, label: "Facing", value: p.facing } : null,
    p.ownership ? { icon: FileText, label: "Ownership", value: p.ownership } : null,
    { icon: Calendar, label: "Listed on", value: formatDate(p.createdAt) },
  ].filter((s) => s !== null);

  return (
    <div className="page py-8 sm:py-12">
      {!isPublic && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <StatusBadge status={p.closed ? "closed" : p.status} />
          {isOwner ? "Only you can see this page until the listing is live." : "Admin preview — not visible to the public."}
          {isOwner && (
            <Link href={`/dashboard/listings/${p.id}/edit`} className="font-semibold underline">
              Edit listing
            </Link>
          )}
        </div>
      )}

      <nav className="text-sm text-muted">
        <Link href={p.purpose === "rent" ? "/rent" : "/buy"} className="hover:text-gold-dark">
          {p.purpose === "rent" ? "Rent" : "Buy"}
        </Link>{" "}
        / {p.category}
      </nav>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="rounded-md bg-navy px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold">
            {PURPOSE_LABELS[p.purpose]}
          </span>
          <h1 className="mt-3 text-4xl leading-tight text-ink sm:text-5xl">{p.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-muted">
            <MapPin size={16} className="text-gold" /> {address}
          </p>
        </div>
        <p className="text-3xl font-bold text-gold-dark sm:text-4xl">{formatPrice(p.price, p.purpose)}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0 space-y-8">
          <Gallery images={p.images} title={p.title} />

          <section className="card p-6">
            <h2 className="text-2xl text-ink">Details</h2>
            <dl className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
              {specs.map((s) => (
                <div key={s.label}>
                  <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted">
                    <s.icon size={14} className="text-gold" /> {s.label}
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card p-6">
            <h2 className="text-2xl text-ink">About this property</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate">{p.description}</p>
            {p.amenities.length > 0 && (
              <>
                <h3 className="mt-6 font-body text-sm font-semibold uppercase tracking-wider text-ink">Amenities</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {p.amenities.map((a) => (
                    <li key={a} className="rounded-md border border-line bg-soft px-3 py-1 text-sm text-slate">
                      {a}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-2xl text-ink">Location</h2>
              <p className="mt-1 text-muted">{address}</p>
            </div>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <MapPin size={15} /> Open in Google Maps
            </a>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-xs uppercase tracking-wider text-muted">Listed by</p>
            <p className="mt-1 text-lg font-semibold text-ink">{p.contactName}</p>
            {user ? (
              <a href={`tel:${p.contactPhone.replace(/\s/g, "")}`} className="btn btn-dark mt-4 w-full">
                <Phone size={15} /> {p.contactPhone}
              </a>
            ) : (
              <Link href="/login" className="btn btn-dark mt-4 w-full">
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
              <h2 className="text-2xl text-ink">Send an enquiry</h2>
              <p className="mt-1 text-sm text-muted">Your message goes directly to the lister.</p>
              <div className="mt-4">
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
        <section className="mt-16">
          <h2 className="text-3xl text-ink">More {p.category} listings</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <PropertyCard key={r.id} property={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
