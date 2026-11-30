import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import PageHeader from "@/components/PageHeader";

export const metadata: Metadata = { title: "FAQ" };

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
    topic: "Builders",
    items: [
      {
        q: "How do builders get a profile page?",
        a: "Sign up as a Builder, fill in your company profile (experience, city, contact details and logo), then add your projects with photos. Projects appear after our team checks them.",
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
      <PageHeader eyebrow="Help" title="Frequently asked questions" />
      <section className="page max-w-3xl py-12">
        {faqs.map((group) => (
          <div key={group.topic} className="mb-10">
            <h2 className="eyebrow">{group.topic}</h2>
            <div className="card mt-3 divide-y divide-line">
              {group.items.map((item) => (
                <details key={item.q} className="group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
                    {item.q}
                    <ChevronDown size={18} className="shrink-0 text-gold transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
        <p className="text-sm text-muted">
          Still have a question?{" "}
          <Link href="/contact" className="font-medium text-gold-dark underline">
            Contact us
          </Link>
        </p>
      </section>
    </>
  );
}
