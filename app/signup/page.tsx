import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import { SIGNUP_ROLES } from "@/lib/constants";
import type { SignupRole } from "@/types";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { role } = await searchParams;
  const initialRole: SignupRole = SIGNUP_ROLES.find((r) => r.value === role)?.value ?? "buyer";

  return (
    <section className="page flex justify-center py-14 sm:py-20">
      <div className="card w-full max-w-xl p-6 sm:p-8">
        <p className="eyebrow">Join free</p>
        <h1 className="mt-1 text-4xl text-ink">Create your account</h1>
        <div className="mt-6">
          <SignupForm initialRole={initialRole} />
        </div>
      </div>
    </section>
  );
}
