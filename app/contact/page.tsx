import type { Metadata } from "next";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EnquiryForm from "@/components/EnquiryForm";
import { getCurrentUser } from "@/lib/auth";
import { BUSINESS } from "@/lib/constants";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, email or message the 50 Bigha team in Shankar Nagar, Raipur.",
};

const details = [
  { icon: Phone, label: "Call us", value: BUSINESS.phone, href: BUSINESS.phoneHref },
  { icon: Mail, label: "Email", value: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
  { icon: MapPin, label: "Office", value: BUSINESS.address, href: BUSINESS.mapUrl },
];

export default async function ContactPage() {
  const user = await getCurrentUser();

  return (
    <>
      <PageHeader
        eyebrow="Let's connect"
        title="Let's talk about your property"
        text="Questions about buying, selling, renting or listing? Send us a message and our team will get back to you."
        image={IMAGES.ctaHouse}
      />
      <section className="section page grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <p className="eyebrow">Contact information</p>
          <h2 className="mt-3 text-4xl text-ink sm:text-5xl">We&apos;re here to help</h2>
          <ul className="mt-8 border-t border-line">
            {details.map((d) => (
              <li key={d.label}>
                <a
                  href={d.href}
                  target={d.href.startsWith("http") ? "_blank" : undefined}
                  rel={d.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group flex items-center gap-4 border-b border-line py-5"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-soft text-forest">
                    <d.icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs uppercase tracking-wider text-muted">{d.label}</span>
                    <span className="block break-words font-medium text-ink group-hover:text-forest">{d.value}</span>
                  </span>
                  <ArrowUpRight size={18} className="shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted">
            <Clock size={15} className="text-moss" /> Monday to Saturday, 10 am – 7 pm
          </p>
        </div>
        <div className="card p-6 sm:p-10">
          <h2 className="font-body text-2xl font-semibold text-ink">Send us a message</h2>
          <p className="mt-1 text-sm text-muted">We usually reply within one working day.</p>
          <div className="mt-6">
            <EnquiryForm
              defaults={user ? { name: user.name, email: user.email, phone: user.phone } : undefined}
              submitLabel="Send message"
            />
          </div>
        </div>
      </section>
    </>
  );
}
