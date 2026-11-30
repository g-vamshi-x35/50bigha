import Link from "next/link";
import { Bath, BedDouble, MapPin, Ruler } from "lucide-react";
import { formatPrice, PURPOSE_LABELS, uploadUrl } from "@/lib/constants";
import type { Property } from "@/types";

export default function PropertyCard({ property }: { property: Property }) {
  return (
    <Link
      href={`/properties/${property.id}`}
      className="card group block overflow-hidden transition-transform duration-200 hover:-translate-y-1"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-line">
        {/* eslint-disable-next-line @next/next/no-img-element -- owner-uploaded photo served by our API */}
        <img
          src={uploadUrl(property.images[0])}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-md bg-ink/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
          {PURPOSE_LABELS[property.purpose]}
        </span>
        <span className="absolute right-3 top-3 rounded-md bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate">
          {property.category}
        </span>
      </div>
      <div className="p-5">
        <p className="text-xl font-bold text-ink">{formatPrice(property.price, property.purpose)}</p>
        <h3 className="mt-1 line-clamp-1 font-body text-base font-medium text-slate">{property.title}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} className="shrink-0 text-gold" />
          <span className="line-clamp-1">
            {property.locality}, {property.city}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-xs text-muted">
          <span className="flex items-center gap-1">
            <Ruler size={13} /> {property.areaSqft.toLocaleString("en-IN")} sqft
          </span>
          {property.bedrooms ? (
            <span className="flex items-center gap-1">
              <BedDouble size={13} /> {property.bedrooms} Bed
            </span>
          ) : null}
          {property.bathrooms ? (
            <span className="flex items-center gap-1">
              <Bath size={13} /> {property.bathrooms} Bath
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
