import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import { formatPrice, PURPOSE_LABELS, uploadUrl } from "@/lib/constants";
import type { Property } from "@/types";

/** Image-led listing card: photo, purpose chip, title, location, key facts and price. */
export default function PropertyCard({ property, priority = false }: { property: Property; priority?: boolean }) {
  const p = property;
  return (
    <Link href={`/properties/${p.id}`} className="group block" aria-label={`${p.title}, ${formatPrice(p.price, p.purpose)}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-sand">
        <Image
          src={uploadUrl(p.images[0])}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink">
          <span className={`h-1.5 w-1.5 rounded-full ${p.purpose === "rent" ? "bg-amber-500" : "bg-emerald-600"}`} />
          {PURPOSE_LABELS[p.purpose]}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {p.category}
        </span>
        {p.images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-ink/60 px-2.5 py-0.5 text-[11px] text-white">
            {p.images.length} photos
          </span>
        )}
      </div>
      <div className="px-1 pt-4">
        <h3 className="line-clamp-1 text-lg text-ink transition-colors group-hover:text-forest">{p.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} className="shrink-0 text-moss" />
          <span className="line-clamp-1">{[p.locality, p.city].filter(Boolean).join(", ")}</span>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate">
          <span className="flex items-center gap-1.5">
            <Ruler size={14} className="text-moss" /> {p.areaSqft.toLocaleString("en-IN")} sq.ft
          </span>
          {p.bedrooms ? (
            <span className="flex items-center gap-1.5">
              <BedDouble size={14} className="text-moss" /> {p.bedrooms} bed
            </span>
          ) : null}
          {p.bathrooms ? (
            <span className="flex items-center gap-1.5">
              <Bath size={14} className="text-moss" /> {p.bathrooms} bath
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-xl font-semibold tracking-tight text-ink">{formatPrice(p.price, p.purpose)}</p>
      </div>
    </Link>
  );
}
