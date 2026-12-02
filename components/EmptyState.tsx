import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export default function EmptyState({ icon: Icon, title, text, action, secondary }: Props) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-moss/40 bg-white/60 px-6 py-14 text-center sm:py-16">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-forest">
        <Icon size={24} strokeWidth={1.6} />
      </span>
      <h3 className="mx-auto mt-5 max-w-md font-display text-3xl font-normal text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">{text}</p>
      {(action || secondary) && (
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {action && (
            <Link href={action.href} className="btn btn-primary">
              {action.label}
            </Link>
          )}
          {secondary && (
            <Link href={secondary.href} className="btn btn-outline">
              {secondary.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
