import type { Metadata, Viewport } from "next";
import { Inter_Tight, Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RevealObserver from "@/components/RevealObserver";
import { getCurrentUser } from "@/lib/auth";
import { SITE_URL } from "@/lib/site";

// Headings: Playfair Display (variable font, weights 400–900).
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

// Homepage hero title only: bold, tightly spaced sans.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: "600",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "50 Bigha | Land, Homes, Rentals & Builders in Raipur",
    template: "%s | 50 Bigha",
  },
  description:
    "Find land and plots, houses, rentals, PG and trusted builders in Raipur, Chhattisgarh. Every listing is checked by our team before it goes live.",
  openGraph: {
    title: "50 Bigha — Land, Homes, Rentals & Builders",
    description: "Verified land, homes, rentals and builders in Raipur, Chhattisgarh.",
    type: "website",
    locale: "en_IN",
    siteName: "50 Bigha",
  },
};

export const viewport: Viewport = {
  themeColor: "#223628",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en-IN" className={`${playfair.variable} ${interTight.variable} ${manrope.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        >
          Skip to content
        </a>
        <Navbar user={user ? { name: user.name, role: user.role } : null} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
