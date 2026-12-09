import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Houses & property for sale",
  description: "Houses, flats, villas, plots and land for sale in Raipur, listed by owners and verified by 50 Bigha.",
};

export default function BuyPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      fixedPurpose="sale"
      action="/buy"
      eyebrow="Houses & properties"
      title="Find a home to call your own"
      text="Houses, flats and villas for sale — listed by owners and sellers, verified by our team."
      image={IMAGES.houseModern}
    />
  );
}
