import type { Metadata } from "next";
import PropertyResults, { type SearchParams } from "@/components/PropertyResults";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Land & plots",
  description: "Residential plots, farm land, agriculture land and industrial land in and around Raipur.",
};

export default function LandPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PropertyResults
      searchParams={searchParams}
      groups={["land"]}
      action="/land"
      eyebrow="Land & plots"
      title="Land to build your future on"
      text="Residential plots, farm and agriculture land and industrial land — with area, ownership and location shared up front."
      image={IMAGES.landField}
    />
  );
}
