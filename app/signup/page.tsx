import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import AuthLayout from "@/components/AuthLayout";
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
  // Old "?role=owner" links open the Seller option.
  const wanted = role === "owner" ? "seller" : role;
  const initialRole: SignupRole = SIGNUP_ROLES.find((r) => r.value === wanted)?.value ?? "buyer";

  return (
    <AuthLayout eyebrow="Join free" title="Create your account">
      <SignupForm initialRole={initialRole} />
    </AuthLayout>
  );
}
