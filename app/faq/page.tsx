import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about buying, renting, listing property and builder profiles on 50 Bigha.",
};

const faqs: { topic: string; items: { q: string; a: string }[] }[] = [
  {
    topic: "Buying & renting",
    items: [
      {
        q: "How do I contact the owner?",
        a: "Open any property and use the enquiry form — your message goes straight to the owner or seller. Signed-in users can also see the contact phone number.",
      },
      {
        q: "Can I save properties to look at later?",
        a: "Yes. Create a free Buyer account and press “Save property” on any listing. Saved properties appear in your dashboard.",
      },
      {
        q: "Which cities do you cover?",
        a: "We're starting in Raipur, Chhattisgarh, and will add more cities as our verification network grows.",
      },
    ],
  },
  {
    topic: "Selling & listing",
    items: [
      {
        q: "Is listing my property free?",
        a: "Yes. Create an Owner or Seller account and add your property with up to 10 photos — there is no charge.",
      },
      {
        q: "Why isn't my listing showing yet?",
        a: "Every listing is checked by our team before it goes live, usually within 2–3 working days. You can see its status in your dashboard.",
      },
      {
        q: "Can I edit or remove my listing?",
        a: "Yes. From your dashboard you can edit details and photos, mark it as sold / rented, or delete it. Edited listings are checked again before going live.",
      },
      {
        q: "What's the difference between Owner and Seller accounts?",
        a: "Owners list property they own. Sellers (such as agents) list property on behalf of owners. Both work the same way.",
      },
    ],
  },
  {
    topic: "Builders & services",
    items: [
      {
        q: "How do builders and service providers get a profile page?",
        a: "Sign up as Builder / services, fill in your company profile (services, experience, city, contact details and logo), then add your projects with photos. Projects appear after our team checks them.",
      },
      {
        q: "What does the “Verified” badge mean?",
        a: "Our team has checked the builder's company details. Builders without the badge are still being reviewed.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help centre"
        title="Frequently asked questions"
        text="Quick answers about buying, renting, listing and builder profiles on 50 Bigha."
        image={IMAGES.rentalLiving}
      />
      <section className="section page grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">FAQ&apos;s</p>
          <h2 className="mt-3 text-4xl text-ink sm:text-5xl">Still unsure about something?</h2>
          <p className="mt-4 text-muted">
            Can&apos;t find your answer here? Our team is happy to help on call, email or WhatsApp.
          </p>
          <Link href="/contact" className="btn btn-primary mt-7">
            Contact us
          </Link>
        </div>
        <div className="space-y-12">
          {faqs.map((group) => (
            <div key={group.topic}>
              <h3 className="eyebrow">{group.topic}</h3>
              <div className="mt-4 border-t border-line">
                {group.items.map((item) => (
                  <details key={item.q} className="group border-b border-line py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <Plus size={20} className="shrink-0 text-moss transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
