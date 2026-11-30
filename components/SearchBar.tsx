import { Search } from "lucide-react";
import { CATEGORY_GROUPS } from "@/lib/constants";

/** Plain GET form — works without JavaScript and keeps filters in the URL. */
export default function SearchBar({
  action = "/properties",
  values = {},
  showPurpose = true,
  withSort = false,
}: {
  action?: string;
  values?: { q?: string; purpose?: string; category?: string; sort?: string };
  showPurpose?: boolean;
  withSort?: boolean;
}) {
  const selects = 1 + Number(showPurpose) + Number(withSort);
  const cols = {
    1: "md:grid-cols-[2fr_1fr_auto]",
    2: "md:grid-cols-[2fr_1fr_1fr_auto]",
    3: "md:grid-cols-[2fr_1fr_1fr_1fr_auto]",
  }[selects];

  return (
    <form action={action} method="get" className={`card grid gap-3 p-3 sm:p-4 ${cols}`}>
      <div>
        <label htmlFor="q" className="sr-only">
          Location or keyword
        </label>
        <input
          id="q"
          name="q"
          defaultValue={values.q}
          placeholder="Search by locality, city or keyword"
          className="input"
        />
      </div>
      {showPurpose ? (
        <div>
          <label htmlFor="purpose" className="sr-only">
            Buy or rent
          </label>
          <select id="purpose" name="purpose" defaultValue={values.purpose ?? ""} className="input">
            <option value="">Buy or rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </div>
      ) : null}
      <div>
        <label htmlFor="category" className="sr-only">
          Property type
        </label>
        <select id="category" name="category" defaultValue={values.category ?? ""} className="input">
          <option value="">All property types</option>
          {CATEGORY_GROUPS.map((g) => (
            <optgroup key={g.key} label={g.label}>
              {g.categories.length > 1 && <option value={g.key}>All {g.label.toLowerCase()}</option>}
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
        <div>
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <select id="sort" name="sort" defaultValue={values.sort ?? ""} className="input">
            <option value="">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      )}
      <button type="submit" className="btn btn-primary">
        <Search size={15} /> Search
      </button>
    </form>
  );
}
