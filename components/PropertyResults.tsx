import type { StaticImageData } from "next/image";
import Link from "next/link";
import { SearchX } from "lucide-react";
import PageHeader from "./PageHeader";
import PropertyCard from "./PropertyCard";
import SearchBar from "./SearchBar";
import EmptyState from "./EmptyState";
import { getPublicProperties, type PropertyFilters } from "@/lib/queries";
import { CATEGORY_GROUPS } from "@/lib/constants";
import type { ListingPurpose } from "@/types";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Listing page: photo header, search, quick type filters and results grid. */
export default async function PropertyResults({
  searchParams,
  fixedPurpose,
  groups,
  action,
  eyebrow,
  title,
  text,
  image,
}: {
  searchParams: SearchParams;
  fixedPurpose?: ListingPurpose;
  /** Limit this page to these category groups (e.g. ["land"]). */
  groups?: string[];
  action: string;
  eyebrow: string;
  title: string;
  text: string;
  image: StaticImageData;
}) {
  const sp = await searchParams;
  const values = {
    q: one(sp.q),
    purpose: fixedPurpose ?? one(sp.purpose),
    category: one(sp.category),
    sort: one(sp.sort),
  };
  const shownGroups = groups ? CATEGORY_GROUPS.filter((g) => groups.includes(g.key)) : CATEGORY_GROUPS;
  const allowed = new Set<string>(shownGroups.flatMap((g) => [g.key, ...g.categories]));
  // On a page limited to one group, an empty or unknown type means "everything in that group".
  const category = groups ? (allowed.has(values.category) ? values.category : groups[0]) : values.category;

  const filters: PropertyFilters = {
    q: values.q || undefined,
    purpose: values.purpose === "sale" || values.purpose === "rent" ? values.purpose : undefined,
    category: category || undefined,
    sort: (["newest", "price-asc", "price-desc"] as const).find((s) => s === values.sort),
  };
  const properties = await getPublicProperties(filters);
  const filtered = Boolean(values.q || values.category || (!fixedPurpose && values.purpose));

  // Quick filters: each group (or, on a one-group page, each type in it).
  const chips =
    shownGroups.length === 1
      ? shownGroups[0].categories.map((c) => ({ label: c, value: c }))
      : shownGroups.map((g) => ({ label: g.label, value: g.key }));
  const chipHref = (value: string) => {
    const params = new URLSearchParams();
    if (values.q) params.set("q", values.q);
    if (!fixedPurpose && values.purpose) params.set("purpose", values.purpose);
    if (value) params.set("category", value);
    if (values.sort) params.set("sort", values.sort);
    const qs = params.toString();
    return qs ? `${action}?${qs}` : action;
  };

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} text={text} image={image} />
      <div className="page relative z-10 -mt-9">
        <SearchBar action={action} values={values} showPurpose={!fixedPurpose} withSort groups={groups} />
      </div>

      <section className="page pb-20 pt-10 sm:pb-28">
        <div className="flex flex-col gap-5 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Property type" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {[{ label: "All", value: "" }, ...chips].map((c) => {
              const active = values.category === c.value;
              return (
                <Link
                  key={c.label}
                  href={chipHref(c.value)}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                    active ? "border-forest bg-forest text-white" : "border-line bg-white text-slate hover:border-moss"
                  }`}
                >
                  {c.label}
                </Link>
              );
            })}
          </nav>
          <p className="shrink-0 text-sm text-muted" aria-live="polite">
            <span className="font-semibold text-ink">{properties.length}</span>{" "}
            {properties.length === 1 ? "property" : "properties"}
            {filtered && (
              <>
                {" · "}
                <Link href={action} className="font-semibold text-forest underline underline-offset-4">
                  Clear filters
                </Link>
              </>
            )}
          </p>
        </div>

        <div className="mt-10">
          {properties.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={filtered ? "Nothing matches that search yet" : "No properties listed here yet"}
              text={
                filtered
                  ? "Try another locality or property type, or clear the filters to see everything."
                  : "Verified listings appear here, with their photos, as soon as owners add them and our team approves them."
              }
              action={filtered ? { label: "Clear filters", href: action } : { label: "List your property", href: "/sell" }}
              secondary={filtered ? undefined : { label: "Talk to our team", href: "/contact" }}
            />
          ) : (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((p, i) => (
                <div key={p.id} data-reveal style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as React.CSSProperties}>
                  <PropertyCard property={p} priority={i < 3} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
