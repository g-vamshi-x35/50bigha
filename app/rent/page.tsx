import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Rentals, rooms & PG",
  description: "Houses, flats, rooms, PG and co-living spaces for rent in Raipur.",
};

export default function RentPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      fixedPurpose="rent"
      action="/rent"
      eyebrow="Rental properties"
      title="Rentals, rooms, PG & co-living"
      text="Family homes, single rooms, PG and co-living spaces for rent — every owner and listing checked."
      image={IMAGES.rentalLiving}
    />
  );
}
