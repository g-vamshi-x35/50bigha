import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EnquiryForm from "@/components/EnquiryForm";
import { getCurrentUser } from "@/lib/auth";
import { BUSINESS } from "@/lib/constants";

export const metadata: Metadata = { title: "Contact" };

const details = [
  { icon: Phone, label: "Phone", value: BUSINESS.phone, href: BUSINESS.phoneHref },
  { icon: Mail, label: "Email", value: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
  { icon: MapPin, label: "Office", value: BUSINESS.address, href: BUSINESS.mapUrl },
];

export default async function ContactPage() {
  const user = await getCurrentUser();

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's talk about your property"
        text="Questions about buying, selling, renting or listing? Send us a message and our team will get back to you."
      />
      <section className="page grid gap-8 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-6 sm:p-8">
          <h2 className="text-3xl text-ink">Send us a message</h2>
          <div className="mt-5">
            <EnquiryForm
              defaults={user ? { name: user.name, email: user.email, phone: user.phone } : undefined}
              submitLabel="Send message"
            />
          </div>
        </div>
        <div className="space-y-4">
          {details.map((d) => (
            <a
              key={d.label}
              href={d.href}
              target={d.href.startsWith("http") ? "_blank" : undefined}
              rel={d.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="card flex items-center gap-4 p-5 transition-colors hover:border-gold"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-gold">
                <d.icon size={20} />
              </span>
              <span>
                <span className="block text-xs uppercase tracking-wider text-muted">{d.label}</span>
                <span className="font-medium text-ink">{d.value}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
