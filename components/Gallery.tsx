"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { uploadUrl } from "@/lib/constants";

export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const many = images.length > 1;
  const go = (step: number) => setIndex((i) => (i + step + images.length) % images.length);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`Photos of ${title}`}
      tabIndex={many ? 0 : undefined}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      className="rounded-[var(--radius-card)] focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] bg-sand">
        <Image
          key={images[index]}
          src={uploadUrl(images[index])}
          alt={`${title} — photo ${index + 1} of ${images.length}`}
          fill
          preload={index === 0}
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="animate-[fade_0.4s_ease] object-cover"
        />
        {many && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
            >
              <ChevronRight size={19} />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-ink/70 px-3 py-1 text-xs text-white" aria-live="polite">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {many && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg transition-opacity ${
                i === index ? "ring-2 ring-forest ring-offset-2 ring-offset-cream" : "opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={uploadUrl(img)} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
