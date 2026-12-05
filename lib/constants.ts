import type { ListingPurpose, ProjectStage, PropertyCategory, Role, SignupRole } from "@/types";

export const CATEGORY_GROUPS: { key: string; label: string; categories: PropertyCategory[] }[] = [
  { key: "homes", label: "Houses & flats", categories: ["House", "Apartment", "Villa"] },
  { key: "rooms", label: "Rooms, PG & co-living", categories: ["Room", "PG", "Co-living"] },
  { key: "land", label: "Land & plots", categories: ["Plot", "Farm Land", "Agriculture Land", "Industrial Land"] },
  { key: "commercial", label: "Commercial", categories: ["Commercial"] },
];

/** Resolves a group key (or the older "residential" key) to its categories. */
export function categoriesFor(key: string): PropertyCategory[] | null {
  if (key === "residential") return ["House", "Apartment", "Villa", "Room", "PG", "Co-living"];
  return CATEGORY_GROUPS.find((g) => g.key === key)?.categories ?? null;
}

export const CATEGORIES: PropertyCategory[] = CATEGORY_GROUPS.flatMap((g) => g.categories);

/** Categories where bedrooms / bathrooms make sense. */
export const BUILT_CATEGORIES: PropertyCategory[] = ["House", "Apartment", "Villa", "Room", "PG", "Co-living", "Commercial"];

export const PURPOSE_LABELS: Record<ListingPurpose, string> = {
  sale: "For sale",
  rent: "For rent",
};

export const FACINGS = ["", "North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"];

export const OWNERSHIP_TYPES = ["", "Freehold", "Leasehold", "Co-operative society", "Power of attorney"];

export const ROLE_LABELS: Record<Role, string> = {
  buyer: "Buyer",
  seller: "Seller",
  owner: "Owner",
  builder: "Builder / services",
  admin: "Admin",
};

/**
 * Account types offered at sign-up. "Owner" is not offered: the site owner signs in as admin.
 * Owner accounts created earlier keep working.
 */
export const SIGNUP_ROLES: { value: SignupRole; label: string; hint: string }[] = [
  { value: "buyer", label: "Buyer", hint: "Find, save and enquire about properties" },
  { value: "seller", label: "Seller", hint: "Sell or rent out your property, or properties you manage" },
  { value: "builder", label: "Builder / services", hint: "Builders, contractors, architects & other property services" },
];

/** Roles that can add property listings ("owner" only for accounts created before sign-up dropped it). */
export const LISTER_ROLES: Role[] = ["owner", "seller"];

/** Services a builder / service account can offer. */
export const SERVICE_TYPES = [
  "Builder & developer",
  "Construction contractor",
  "Architect",
  "Interior designer",
  "Civil engineer",
  "Electrical & plumbing",
  "Legal & registration",
  "Property valuation",
];

/** Well-known Raipur localities, used to suggest searches by location. */
export const POPULAR_LOCALITIES = [
  "Shankar Nagar",
  "VIP Road",
  "Telibandha",
  "Naya Raipur",
  "Amlidih",
  "Mowa",
  "Devendra Nagar",
  "Saddu",
  "Tatibandh",
  "Kota",
];

export const STAGE_LABELS: Record<ProjectStage, string> = {
  upcoming: "Upcoming",
  ongoing: "Under construction",
  completed: "Completed",
};

export const BUSINESS = {
  phone: "+91 91831 43409",
  phoneHref: "tel:+919183143409",
  email: "bighalandhouse@gmail.com",
  address: "Shankar Nagar, Raipur, Chhattisgarh",
  mapUrl: "https://share.google/bEJbO7ba7LimQ0Him",
};

/** Formats rupees the Indian way: ₹35 Lakh, ₹1.25 Cr, ₹12,000. */
export function formatPrice(value: number, purpose?: ListingPurpose): string {
  let text: string;
  if (value >= 1_00_00_000) text = `₹${trim(value / 1_00_00_000)} Cr`;
  else if (value >= 1_00_000) text = `₹${trim(value / 1_00_000)} Lakh`;
  else text = `₹${value.toLocaleString("en-IN")}`;
  return purpose === "rent" ? `${text} / month` : text;
}

const trim = (n: number) => String(Number(n.toFixed(2)));

export const uploadUrl = (name: string) => `/api/uploads/${name}`;

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
