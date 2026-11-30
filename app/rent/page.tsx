import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";

export const metadata: Metadata = { title: "Rent property" };

export default function RentPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      fixedPurpose="rent"
      action="/rent"
      eyebrow="Rent"
      title="Property for rent"
      text="Rooms, PG, family homes and commercial spaces for rent — every owner and listing checked."
    />
  );
}
