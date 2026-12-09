import type { MetadataRoute } from "next";
import { getPublicBuilders, getPublicProperties } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";

// Built per request so new listings appear straight away (and the build never needs the database).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/land", "/buy", "/rent", "/properties", "/builders", "/sell", "/about", "/contact", "/faq"].map(
    (p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.7 })
  );
  const [properties, builders] = await Promise.all([getPublicProperties(), getPublicBuilders()]);
  return [
    ...pages,
    ...properties.map((p) => ({ url: `${SITE_URL}/properties/${p.id}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...builders.map(({ profile }) => ({ url: `${SITE_URL}/builders/${profile.userId}`, lastModified: profile.updatedAt, priority: 0.6 })),
  ];
}
