import { Search } from "lucide-react";
import { CATEGORY_GROUPS } from "@/lib/constants";

/** Plain GET form: works without JavaScript and keeps filters in the URL. */
export default function SearchBar({
  action = "/properties",
  values = {},
  showPurpose = true,
  withSort = false,
  groups,
  compact = false,
}: {
  action?: string;
  values?: { q?: string; purpose?: string; category?: string; sort?: string };
  showPurpose?: boolean;
  withSort?: boolean;
  /** Limit the property-type list to these category groups. */
  groups?: string[];
  /** Smaller version for the homepage hero. */
  compact?: boolean;
}) {
  const shownGroups = groups ? CATEGORY_GROUPS.filter((g) => groups.includes(g.key)) : CATEGORY_GROUPS;
  const field = `flex min-w-0 flex-col gap-0.5 px-4 ${compact ? "py-2 md:py-1" : "py-2.5 md:py-1.5"}`;
  const caption = `${compact ? "text-[10px]" : "text-[11px]"} font-semibold uppercase tracking-[0.14em] text-muted`;
  const control = `w-full bg-transparent ${compact ? "text-sm" : "text-[15px]"} text-ink focus:outline-none`;

  return (
    <form
      action={action}
      method="get"
      role="search"
      className={`grid gap-1 rounded-[22px] bg-white ${compact ? "p-1.5" : "p-2"} text-left shadow-[var(--shadow-soft)] md:flex md:items-center md:divide-x md:divide-line md:rounded-full`}
    >
      <div className={`${field} md:flex-[1.6]`}>
        <label htmlFor="q" className={caption}>
          Location
        </label>
        <input
          id="q"
          name="q"
          defaultValue={values.q}
          placeholder="Locality, city or keyword"
          className={`${control} placeholder:text-muted/70`}
        />
      </div>
      {showPurpose && (
        <div className={`${field} md:flex-1`}>
          <label htmlFor="purpose" className={caption}>
            Looking to
          </label>
          <select id="purpose" name="purpose" defaultValue={values.purpose ?? ""} className={control}>
            <option value="">Buy or rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>
      )}
      <div className={`${field} md:flex-1`}>
        <label htmlFor="category" className={caption}>
          Property type
        </label>
        <select id="category" name="category" defaultValue={values.category ?? ""} className={control}>
          <option value="">{groups?.length === 1 ? `All ${shownGroups[0].label.toLowerCase()}` : "All types"}</option>
          {shownGroups.map((g) => (
            <optgroup key={g.key} label={g.label}>
              {g.categories.length > 1 && shownGroups.length > 1 && <option value={g.key}>All {g.label.toLowerCase()}</option>}
              {g.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      {withSort && (
        <div className={`${field} md:flex-1`}>
          <label htmlFor="sort" className={caption}>
            Sort by
          </label>
          <select id="sort" name="sort" defaultValue={values.sort ?? ""} className={control}>
            <option value="">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      )}
      <div className="p-1 md:border-none! md:pl-2">
        <button type="submit" className={`btn btn-primary w-full md:w-auto ${compact ? "md:h-10 md:px-5 text-sm" : "md:h-12 md:px-6"}`}>
          <Search size={16} /> Search
        </button>
      </div>
    </form>
  );
}
