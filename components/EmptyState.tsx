import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  text: string;
  action?: { label: string; href: string };
}

export default function EmptyState({ icon: Icon, title, text, action }: Props) {
  return (
    <div className="rounded-[20px] border border-dashed border-gold/50 bg-white px-6 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10 text-gold-dark">
        <Icon size={24} strokeWidth={1.75} />
      </span>
      <h3 className="mt-4 text-2xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{text}</p>
      {action && (
        <Link href={action.href} className="btn btn-primary mt-6">
          {action.label}
        </Link>
      )}
    </div>
  );
}
