"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import LogoutButton from "./LogoutButton";
import type { Role } from "@/types";

const links = [
  { label: "Land & Plots", href: "/land" },
  { label: "Buy", href: "/buy" },
  { label: "Rent", href: "/rent" },
  { label: "Builders & Services", href: "/builders" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Pages that open with a full-width photo; the navbar sits transparently on top of it. */
const HERO_ROUTES = ["/", "/land", "/buy", "/rent", "/properties", "/builders", "/sell", "/about", "/contact", "/faq"];
const hasHero = (path: string) => HERO_ROUTES.includes(path) || /^\/builders\/[^/]+$/.test(path);

export default function Navbar({ user }: { user: { name: string; role: Role } | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const overHero = hasHero(pathname) && !scrolled && !open;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const linkColor = overHero ? "text-white/85 hover:text-white" : "text-slate hover:text-forest";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-300 ${
          overHero ? "bg-transparent" : "bg-cream/95 shadow-[0_1px_0_rgba(28,31,29,0.08)] backdrop-blur"
        }`}
      >
        <nav className="page flex h-[72px] items-center justify-between gap-4" aria-label="Main">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="50 Bigha home">
            <span className="relative h-9 w-9 overflow-hidden rounded-full">
              <Image src="/brand/icon.png" alt="" fill sizes="36px" className="object-cover" preload />
            </span>
            <span className="leading-none">
              <span className={`block text-[17px] font-bold tracking-[0.18em] ${overHero ? "text-white" : "text-ink"}`}>
                50 BIGHA
              </span>
              <span className={`mt-0.5 block text-[9px] font-semibold tracking-[0.32em] ${overHero ? "text-white/70" : "text-moss"}`}>
                REAL ESTATE
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 xl:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors ${linkColor} ${
                    isActive(l.href) ? "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:bg-current" : ""
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/dashboard" className={`hidden px-3 py-2 text-sm font-semibold sm:block ${linkColor}`}>
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className={`hidden px-3 py-2 text-sm font-semibold sm:block ${linkColor}`}>
                Sign in
              </Link>
            )}
            <Link href="/sell" className={`btn btn-sm hidden sm:inline-flex ${overHero ? "btn-light" : "btn-primary"}`}>
              List property <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors xl:hidden ${
                overHero ? "border-white/40 text-white" : "border-line text-ink"
              }`}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {open && (
          <div id="mobile-menu" className="h-[calc(100dvh-72px)] overflow-y-auto bg-cream xl:hidden">
            <ul className="page pb-10 pt-4">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`flex items-center justify-between border-b border-line py-4 text-2xl font-medium tracking-tight ${
                      isActive(l.href) ? "text-forest" : "text-ink"
                    }`}
                  >
                    {l.label}
                    <ArrowUpRight size={20} className="text-moss" />
                  </Link>
                </li>
              ))}
              <li className="mt-8 grid gap-3">
                <Link href="/sell" className="btn btn-primary">
                  List your property
                </Link>
                {user ? (
                  <>
                    <Link href="/dashboard" className="btn btn-outline">
                      My dashboard
                    </Link>
                    <LogoutButton className="btn text-muted" />
                  </>
                ) : (
                  <>
                    <Link href="/login" className="btn btn-outline">
                      Sign in
                    </Link>
                    <Link href="/signup" className="btn text-forest">
                      Create a free account
                    </Link>
                  </>
                )}
              </li>
            </ul>
          </div>
        )}
      </header>
      {/* Pages without a hero photo start below the fixed navbar. */}
      {!hasHero(pathname) && <div aria-hidden className="h-[72px]" />}
    </>
  );
}
