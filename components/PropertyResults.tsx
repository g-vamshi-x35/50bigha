import { SearchX } from "lucide-react";
import Link from "next/link";
import PageHeader from "./PageHeader";
import PropertyCard from "./PropertyCard";
import SearchBar from "./SearchBar";
import EmptyState from "./EmptyState";
import { getPublicProperties, type PropertyFilters } from "@/lib/queries";
import type { ListingPurpose } from "@/types";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function PropertyResults({
  searchParams,
  fixedPurpose,
  action,
  eyebrow,
  title,
  text,
}: {
  searchParams: SearchParams;
  fixedPurpose?: ListingPurpose;
  action: string;
  eyebrow: string;
  title: string;
  text: string;
}) {
  const sp = await searchParams;
  const values = {
    q: one(sp.q),
    purpose: fixedPurpose ?? one(sp.purpose),
    category: one(sp.category),
    sort: one(sp.sort),
  };
  const filters: PropertyFilters = {
    q: values.q || undefined,
    purpose: values.purpose === "sale" || values.purpose === "rent" ? values.purpose : undefined,
    category: values.category || undefined,
    sort: (["newest", "price-asc", "price-desc"] as const).find((s) => s === values.sort),
  };
  const properties = await getPublicProperties(filters);
  const filtered = Boolean(values.q || values.category || (!fixedPurpose && values.purpose));

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} text={text} />
      <div className="page -mt-6 text-ink">
        <SearchBar action={action} values={values} showPurpose={!fixedPurpose} withSort />
      </div>
      <section className="page py-10 sm:py-14">
        <p className="mb-6 text-sm text-muted">
          {properties.length} {properties.length === 1 ? "property" : "properties"} found
          {filtered && (
            <>
              {" · "}
              <Link href={action} className="font-medium text-gold-dark underline">
                Clear filters
              </Link>
            </>
          )}
        </p>
        {properties.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={filtered ? "No properties match your search" : "No properties listed here yet"}
            text={
              filtered
                ? "Try a different locality or property type, or clear the filters."
                : "Verified listings appear here as soon as owners add them and our team approves them."
            }
            action={filtered ? { label: "Clear filters", href: action } : { label: "List your property", href: "/sell" }}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
