import type { Metadata } from "next";
import DashboardTabs from "@/components/dashboard/DashboardTabs";
import { requireUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";
import type { Role } from "@/types";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

const TABS: Record<Role, { label: string; href: string }[]> = {
  buyer: [
    { label: "Saved & enquiries", href: "/dashboard" },
    { label: "Account", href: "/dashboard/account" },
  ],
  owner: [
    { label: "My listings", href: "/dashboard" },
    { label: "Add property", href: "/dashboard/listings/new" },
    { label: "Enquiries", href: "/dashboard/enquiries" },
    { label: "Account", href: "/dashboard/account" },
  ],
  seller: [
    { label: "My listings", href: "/dashboard" },
    { label: "Add property", href: "/dashboard/listings/new" },
    { label: "Enquiries", href: "/dashboard/enquiries" },
    { label: "Account", href: "/dashboard/account" },
  ],
  builder: [
    { label: "Overview", href: "/dashboard" },
    { label: "Company profile", href: "/dashboard/company" },
    { label: "Add project", href: "/dashboard/projects/new" },
    { label: "Enquiries", href: "/dashboard/enquiries" },
    { label: "Account", href: "/dashboard/account" },
  ],
  admin: [
    { label: "Review", href: "/dashboard" },
    { label: "Messages", href: "/dashboard/enquiries" },
    { label: "Account", href: "/dashboard/account" },
  ],
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <>
      <section className="pattern-dark text-white">
        <div className="page py-8">
          <p className="eyebrow text-gold">{ROLE_LABELS[user.role]} dashboard</p>
          <h1 className="mt-1 text-4xl">Hello, {user.name.split(" ")[0]}</h1>
        </div>
      </section>
      <div className="border-b border-line bg-white">
        <div className="page">
          <DashboardTabs tabs={TABS[user.role]} />
        </div>
      </div>
      <div className="page py-8 sm:py-10">{children}</div>
    </>
  );
}
