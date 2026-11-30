import { CheckCircle2 } from "lucide-react";
import AdminOverview from "@/components/dashboard/AdminOverview";
import BuilderOverview from "@/components/dashboard/BuilderOverview";
import BuyerOverview from "@/components/dashboard/BuyerOverview";
import ListerOverview from "@/components/dashboard/ListerOverview";
import { requireUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const [db, { saved }] = await Promise.all([liveDb(), searchParams]);

  let view;
  switch (user.role) {
    case "admin":
      view = <AdminOverview db={db} />;
      break;
    case "builder":
      view = <BuilderOverview db={db} user={user} />;
      break;
    case "owner":
    case "seller":
      view = <ListerOverview db={db} user={user} />;
      break;
    default:
      view = <BuyerOverview db={db} user={user} />;
  }

  return (
    <>
      {saved && (
        <p className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900" role="status">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          {user.role === "builder"
            ? "Saved. New and edited projects go live after our team checks them."
            : "Saved. Our team will check your listing — it goes live as soon as it's approved."}
        </p>
      )}
      {view}
    </>
  );
}
