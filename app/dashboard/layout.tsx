import type { Metadata } from "next";
import LogoutButton from "@/components/LogoutButton";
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
    { label: "Company & services", href: "/dashboard/company" },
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
      <section className="border-b border-line bg-white">
        <div className="page flex flex-wrap items-end justify-between gap-4 pb-2 pt-10">
          <div>
            <p className="eyebrow">{ROLE_LABELS[user.role]} dashboard</p>
            <h1 className="mt-2 text-4xl text-ink sm:text-5xl">Hello, {user.name.split(" ")[0]}</h1>
          </div>
          <LogoutButton className="btn btn-outline btn-sm mb-2" />
        </div>
        <div className="page mt-6">
          <DashboardTabs tabs={TABS[user.role]} />
        </div>
      </section>
      <div className="dash page py-10 sm:py-12">{children}</div>
    </>
  );
}
