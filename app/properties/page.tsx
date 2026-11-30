import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";

export const metadata: Metadata = { title: "All properties" };

export default function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      action="/properties"
      eyebrow="All listings"
      title="Properties in Raipur"
      text="Homes, plots, land and commercial spaces — every listing checked by our team before it goes live."
    />
  );
}
