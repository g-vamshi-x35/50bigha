import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";

export const metadata: Metadata = { title: "Buy property" };

export default function BuyPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      fixedPurpose="sale"
      action="/buy"
      eyebrow="Buy"
      title="Property for sale"
      text="Houses, apartments, villas, plots and land for sale — listed by owners and sellers, verified by us."
    />
  );
}
