import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

/** Full-width photo header for inner pages. The navbar sits on top of it. */
export default function PageHeader({
  eyebrow,
  title,
  text,
  image,
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  /** A site photo, or an uploaded photo URL. */
  image: StaticImageData | string;
  children?: ReactNode;
}) {
  return (
    <section className="photo-overlay relative isolate flex min-h-[440px] items-end overflow-hidden bg-forest-dark text-white sm:min-h-[500px]">
      <Image
        src={image}
        alt=""
        fill
        preload
        placeholder={typeof image === "string" ? "empty" : "blur"}
        sizes="100vw"
        className="hero-zoom -z-10 object-cover"
      />
      <div className="page relative z-10 pb-14 pt-32 sm:pb-16">
        {eyebrow && <p className="eyebrow text-white/80">{eyebrow}</p>}
        <h1 className="mt-3 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{text}</p>}
        {children}
      </div>
    </section>
  );
}
