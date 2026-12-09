import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import NewsletterForm from "./NewsletterForm";
import { BUSINESS } from "@/lib/constants";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Land & plots", href: "/land" },
      { label: "Houses for sale", href: "/buy" },
      { label: "Rentals & PG", href: "/rent" },
      { label: "All properties", href: "/properties" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Builders & services", href: "/builders" },
      { label: "List your property", href: "/sell" },
      { label: "Join as a builder", href: "/signup?role=builder" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-cream text-ink">
      <div className="page grid gap-14 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-20 lg:py-20">
        <div>
          <Link href="/" className="flex items-center gap-3" aria-label="50 Bigha home">
            <span className="relative h-11 w-11 overflow-hidden rounded-full">
              <Image src="/brand/icon.png" alt="" fill sizes="44px" className="object-cover" />
            </span>
            <span className="text-xl font-bold tracking-[0.18em]">50 BIGHA</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
            Land, homes, rentals and trusted builders in Raipur — every listing checked by our team
            before it goes live.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-slate">
            <li>
              <a href={BUSINESS.phoneHref} className="inline-flex items-center gap-2.5 hover:text-forest">
                <Phone size={15} className="shrink-0 text-moss" /> {BUSINESS.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BUSINESS.email}`} className="inline-flex items-center gap-2.5 hover:text-forest">
                <Mail size={15} className="shrink-0 text-moss" /> {BUSINESS.email}
              </a>
            </li>
            <li>
              <a href={BUSINESS.mapUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-forest">
                <MapPin size={15} className="shrink-0 text-moss" /> {BUSINESS.address}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="text-sm font-semibold">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-sm text-muted transition-colors hover:text-forest">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-col gap-4 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold">New listings in your inbox</p>
              <p className="mt-1 text-xs text-muted">One short email when new verified properties go live.</p>
            </div>
            <div className="w-full md:max-w-sm">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </div>
      <div className="page flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} 50 Bigha Real Estate. All rights reserved.</p>
        <p>Building trust, creating futures · Raipur, Chhattisgarh</p>
      </div>
    </footer>
  );
}
