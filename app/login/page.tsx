import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import AuthLayout from "@/components/AuthLayout";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthLayout eyebrow="Welcome back" title="Sign in">
      <LoginForm />
    </AuthLayout>
  );
}
