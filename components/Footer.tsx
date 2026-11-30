import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import NewsletterForm from "./NewsletterForm";
import { BUSINESS } from "@/lib/constants";

const columns = [
  {
    title: "Property",
    links: [
      { label: "Buy", href: "/buy" },
      { label: "Rent", href: "/rent" },
      { label: "Land", href: "/properties?category=land" },
      { label: "All properties", href: "/properties" },
    ],
  },
  {
    title: "For you",
    links: [
      { label: "List your property", href: "/sell" },
      { label: "Builders", href: "/builders" },
      { label: "Create account", href: "/signup" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="page grid gap-12 py-14 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/50">
              <Image src="/brand/icon.png" alt="" fill sizes="40px" className="object-cover" />
            </span>
            <span className="font-display text-2xl font-semibold tracking-wide">50 BIGHA</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
            Find • Build • Rent • Invest. Buy, sell and rent verified property in Raipur from one
            trusted platform.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-white/70">
            <li>
              <a href={BUSINESS.phoneHref} className="flex items-center gap-2 hover:text-gold">
                <Phone size={14} className="text-gold" /> {BUSINESS.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BUSINESS.email}`} className="flex items-center gap-2 hover:text-gold">
                <Mail size={14} className="text-gold" /> {BUSINESS.email}
              </a>
            </li>
            <li>
              <a href={BUSINESS.mapUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-gold">
                <MapPin size={14} className="text-gold" /> {BUSINESS.address}
              </a>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_1.5fr]">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="whitespace-nowrap text-sm text-white/65 transition-colors hover:text-gold">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3 xl:col-span-1">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">New listings by email</p>
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="page py-5 text-center text-xs tracking-[0.15em] text-white/45">
          © {new Date().getFullYear()} 50 BIGHA REAL ESTATE — BUILDING TRUST, CREATING FUTURES.
        </p>
      </div>
    </footer>
  );
}
