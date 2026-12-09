import type { ReactNode } from "react";

/** Small uppercase label + large display heading, as used across the site. */
export default function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  light = false,
  action,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  light?: boolean;
  action?: ReactNode;
}) {
  const center = align === "center";
  return (
    <div
      data-reveal
      className={`flex flex-col gap-6 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}
    >
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className={`eyebrow ${light ? "text-white/85" : ""}`}>{eyebrow}</p>}
        <h2 className={`mt-3 text-4xl sm:text-5xl lg:text-6xl ${light ? "text-white" : "text-ink"}`}>{title}</h2>
        {text && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${light ? "text-white/75" : "text-muted"}`}>{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
