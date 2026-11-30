"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, X } from "lucide-react";
import LogoutButton from "./LogoutButton";
import type { Role } from "@/types";

const links = [
  { label: "Buy", href: "/buy" },
  { label: "Rent", href: "/rent" },
  { label: "Land", href: "/properties?category=land" },
  { label: "Builders", href: "/builders" },
  { label: "Sell", href: "/sell" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar({ user }: { user: { name: string; role: Role } | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => {
    const base = href.split("?")[0];
    return base !== "/properties" && (pathname === base || pathname.startsWith(`${base}/`));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/95 backdrop-blur">
      <nav className="page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="relative h-9 w-9 overflow-hidden rounded-full ring-1 ring-gold/50">
            <Image src="/brand/icon.png" alt="" fill sizes="36px" className="object-cover" priority />
          </span>
          <span className="leading-none">
            <span className="block font-display text-xl font-semibold tracking-wide text-white">50 BIGHA</span>
            <span className="block text-[9px] font-medium tracking-[0.35em] text-gold">REAL ESTATE</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-md px-3 py-2 text-[13px] font-medium uppercase tracking-wider transition-colors ${
                  isActive(l.href) ? "text-gold" : "text-white/80 hover:text-gold"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                <LayoutDashboard size={14} /> Dashboard
              </Link>
              <LogoutButton className="btn btn-sm border-white/20 text-white hover:border-gold hover:text-gold" />
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-sm border-white/20 text-white hover:border-gold hover:text-gold">
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Join free
              </Link>
            </div>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-white lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/10 bg-ink lg:hidden">
          <ul className="page py-4">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`block border-b border-white/10 py-3.5 font-display text-2xl ${
                    isActive(l.href) ? "text-gold" : "text-white"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-6 grid gap-3">
              {user ? (
                <>
                  <Link href="/dashboard" className="btn btn-primary">
                    My dashboard
                  </Link>
                  <LogoutButton className="btn border-white/20 text-white" />
                </>
              ) : (
                <>
                  <Link href="/signup" className="btn btn-primary">
                    Join free
                  </Link>
                  <Link href="/login" className="btn border-white/20 text-white">
                    Sign in
                  </Link>
                </>
              )}
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
