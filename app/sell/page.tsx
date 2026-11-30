import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Camera, ClipboardList, MessageSquare, UserPlus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { LISTER_ROLES } from "@/lib/constants";

export const metadata: Metadata = { title: "Sell or rent out your property" };

const steps = [
  { icon: UserPlus, title: "Create a free account", text: "Choose Owner if it's your property, or Seller if you manage it for someone." },
  { icon: ClipboardList, title: "Add the details", text: "Price, area, type, location, bedrooms, facing and amenities." },
  { icon: Camera, title: "Upload photos", text: "Up to 10 photos: front, living room, bedroom, kitchen, bathroom and road." },
  { icon: BadgeCheck, title: "We check it", text: "Our team verifies the listing, usually within 2–3 working days." },
  { icon: MessageSquare, title: "Get enquiries", text: "Buyers and tenants message you; you see them in your dashboard." },
];

export default async function SellPage() {
  const user = await getCurrentUser();
  const canList = !!user && LISTER_ROLES.includes(user.role);

  return (
    <>
      <PageHeader
        eyebrow="Sell or rent out"
        title="List your property for free"
        text="Reach buyers and tenants in Raipur. Your listing goes live with your photos as soon as our team has checked it."
      >
        <div className="mt-7 flex flex-wrap gap-3">
          {canList ? (
            <Link href="/dashboard/listings/new" className="btn btn-primary">
              Add a property
            </Link>
          ) : user ? (
            <p className="max-w-xl rounded-lg border border-white/15 bg-white/5 p-4 text-sm text-white/80">
              You&apos;re signed in with a {user.role} account, which can&apos;t add property listings.
              To list a property, create a separate Owner or Seller account.
            </p>
          ) : (
            <>
              <Link href="/signup?role=owner" className="btn btn-primary">
                I&apos;m the owner
              </Link>
              <Link href="/signup?role=seller" className="btn border-white/25 text-white hover:border-gold hover:text-gold">
                I&apos;m a seller / agent
              </Link>
              <Link href="/login" className="btn border-white/25 text-white hover:border-gold hover:text-gold">
                Already have an account? Sign in
              </Link>
            </>
          )}
        </div>
      </PageHeader>

      <section className="page py-14">
        <h2 className="text-4xl text-ink">How it works</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.title} className="card p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-gold">
                <s.icon size={20} strokeWidth={1.75} />
              </span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-gold-dark">Step {i + 1}</p>
              <h3 className="mt-1 font-body text-base font-semibold text-ink">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="card mt-10 grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
          <div>
            <h3 className="text-2xl text-ink">Our listing rules</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate">
              <li>Only list property you own or are authorised to sell or rent out.</li>
              <li>Use real photos of the actual property.</li>
              <li>Give the correct price, area and location.</li>
              <li>Fake or misleading listings are removed.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-2xl text-ink">Are you a builder?</h3>
            <p className="mt-3 text-sm text-slate">
              Builder accounts get a company profile page showing your experience, completed and
              ongoing projects with photos, and a contact form.
            </p>
            <Link href="/signup?role=builder" className="btn btn-outline mt-4">
              Join as a builder
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
