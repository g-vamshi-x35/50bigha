import "server-only";
import { connection } from "next/server";
import { readDb } from "./db";
import { CATEGORY_GROUPS } from "./constants";
import type { ListingPurpose, Property, PropertyCategory } from "@/types";

/** Read the live database for this request (never baked in at build time). */
export async function liveDb() {
  await connection();
  return readDb();
}

const newestFirst = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);

export interface PropertyFilters {
  purpose?: ListingPurpose;
  /** A category name or a group key like "land". */
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price-asc" | "price-desc";
}

/** Public listings: approved and not yet sold/rented. */
export async function getPublicProperties(filters: PropertyFilters = {}): Promise<Property[]> {
  const db = await liveDb();
  const group = CATEGORY_GROUPS.find((g) => g.key === filters.category);
  const q = filters.q?.toLowerCase().trim();

  const list = db.properties.filter((p) => {
    if (p.status !== "approved" || p.closed) return false;
    if (filters.purpose && p.purpose !== filters.purpose) return false;
    if (group && !group.categories.includes(p.category)) return false;
    if (!group && filters.category && p.category !== (filters.category as PropertyCategory)) return false;
    if (filters.minPrice && p.price < filters.minPrice) return false;
    if (filters.maxPrice && p.price > filters.maxPrice) return false;
    if (q) {
      const haystack = [p.title, p.locality, p.city, p.district, p.state, p.category].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "price-asc") return list.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-desc") return list.sort((a, b) => b.price - a.price);
  return list.sort(newestFirst);
}

/** Builder profiles shown publicly, with their approved projects. */
export async function getPublicBuilders() {
  const db = await liveDb();
  return db.builderProfiles
    .map((profile) => ({
      profile,
      projects: db.projects.filter((p) => p.builderId === profile.userId && p.status === "approved").sort(newestFirst),
    }))
    .sort((a, b) => Number(b.profile.verified) - Number(a.profile.verified) || b.profile.experienceYears - a.profile.experienceYears);
}

export { newestFirst };
