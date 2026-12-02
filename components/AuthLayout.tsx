import Image from "next/image";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { IMAGES } from "@/lib/images";

/** Split screen for sign in / sign up: photo on the left, form on the right. */
export default function AuthLayout({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="grid min-h-[calc(100svh-72px)] lg:grid-cols-[1fr_1.1fr]">
      <div className="photo-overlay relative isolate hidden overflow-hidden bg-forest-dark lg:block">
        <Image src={IMAGES.authHouse} alt="" fill placeholder="blur" sizes="50vw" className="-z-10 object-cover" />
        <div className="absolute inset-x-0 bottom-0 z-10 p-12 text-white">
          <p className="font-display text-5xl leading-tight">Land, homes &amp; builders you can trust.</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
            <ShieldCheck size={16} /> Every listing is checked by our team before it goes live.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-14 sm:px-8 sm:py-20">
        <div className="w-full max-w-lg">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-5xl text-ink">{title}</h1>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
