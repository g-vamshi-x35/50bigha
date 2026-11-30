import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <section className="page flex justify-center py-14 sm:py-20">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-1 text-4xl text-ink">Sign in</h1>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </section>
  );
}
