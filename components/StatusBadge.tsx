import type { ReviewStatus } from "@/types";

const styles: Record<ReviewStatus | "closed", { label: string; cls: string }> = {
  pending: { label: "Waiting for review", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  approved: { label: "Live", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  rejected: { label: "Not approved", cls: "bg-red-50 text-red-700 border-red-200" },
  closed: { label: "Sold / rented", cls: "bg-slate-100 text-slate-700 border-slate-200" },
};

export default function StatusBadge({ status }: { status: ReviewStatus | "closed" }) {
  const s = styles[status];
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${s.cls}`}>
      {s.label}
    </span>
  );
}
