import "server-only";
import { int, isPhone, str } from "./api";
import { BUILT_CATEGORIES, CATEGORIES, FACINGS, OWNERSHIP_TYPES } from "./constants";
import type { ListingPurpose, Property, PropertyCategory } from "@/types";

export type ListingFields = Omit<
  Property,
  "id" | "ownerId" | "images" | "status" | "closed" | "createdAt" | "updatedAt"
>;

/** Validates the add/edit listing form. Returns the clean fields or an error message. */
export function parseListingForm(form: FormData): { fields?: ListingFields; error?: string } {
  const purpose = str(form, "purpose") as ListingPurpose;
  const category = str(form, "category") as PropertyCategory;
  const price = int(form, "price");
  const areaSqft = int(form, "areaSqft");
  const built = BUILT_CATEGORIES.includes(category);
  const bedrooms = built ? int(form, "bedrooms") : null;
  const bathrooms = built ? int(form, "bathrooms") : null;
  const facing = str(form, "facing", 20);
  const ownership = str(form, "ownership", 40);

  const fields: ListingFields = {
    title: str(form, "title", 120),
    purpose,
    category,
    price: price ?? 0,
    areaSqft: areaSqft ?? 0,
    bedrooms,
    bathrooms,
    parking: form.get("parking") === "on",
    facing: FACINGS.includes(facing) ? facing : "",
    ownership: OWNERSHIP_TYPES.includes(ownership) ? ownership : "",
    locality: str(form, "locality", 120),
    city: str(form, "city", 60),
    district: str(form, "district", 60),
    state: str(form, "state", 60),
    description: str(form, "description", 3000),
    amenities: str(form, "amenities", 500)
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean)
      .slice(0, 20),
    contactName: str(form, "contactName", 80),
    contactPhone: str(form, "contactPhone", 20),
  };

  if (fields.title.length < 5) return { error: "Give the property a title (at least 5 characters)." };
  if (purpose !== "sale" && purpose !== "rent") return { error: "Choose sale or rent." };
  if (!CATEGORIES.includes(category)) return { error: "Choose a property type." };
  if (!price || Number.isNaN(price)) return { error: "Enter the price in rupees (numbers only)." };
  if (!areaSqft || Number.isNaN(areaSqft)) return { error: "Enter the area in square feet (numbers only)." };
  if (Number.isNaN(bedrooms) || Number.isNaN(bathrooms)) return { error: "Bedrooms and bathrooms must be numbers." };
  if (!fields.locality || !fields.city || !fields.state) {
    return { error: "Enter the locality, city and state." };
  }
  if (fields.description.length < 20) return { error: "Describe the property in at least 20 characters." };
  if (!fields.contactName) return { error: "Enter the contact name for this listing." };
  if (!isPhone(fields.contactPhone)) return { error: "Enter a valid contact phone number." };

  return { fields };
}
