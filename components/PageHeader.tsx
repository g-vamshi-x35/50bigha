import type { ReactNode } from "react";

/** Dark navy band at the top of inner pages. */
export default function PageHeader({
  eyebrow,
  title,
  text,
  children,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <section className="pattern-dark text-white">
      <div className="page py-12 sm:py-16">
        {eyebrow && <p className="eyebrow text-gold">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-4xl leading-tight sm:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-base text-white/70">{text}</p>}
        {children}
      </div>
    </section>
  );
}
