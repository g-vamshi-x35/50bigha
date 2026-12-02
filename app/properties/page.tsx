import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "All properties",
  description: "Browse verified land, homes, rentals and commercial property in Raipur.",
};

export default function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      action="/properties"
      eyebrow="All listings"
      title="Every property, one place"
      text="Land, homes, rentals and commercial spaces in Raipur — each listing checked by our team before it goes live."
      image={IMAGES.interiorWide}
    />
  );
}
