"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client";
import { SIGNUP_ROLES } from "@/lib/constants";
import type { SignupRole } from "@/types";

function useSubmit(url: string) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (body: unknown) => {
    setBusy(true);
    setError("");
    const res = await postJson(url, body);
    if (res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };
  return { busy, error, submit };
}

export function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { busy, error, submit } = useSubmit("/api/auth/login");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(form);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="input"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="input"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-center text-sm text-muted">
        New to 50 Bigha?{" "}
        <Link href="/signup" className="font-medium text-forest underline">
          Create a free account
        </Link>
      </p>
      <p className="text-center text-xs text-muted">
        Forgot your password?{" "}
        <Link href="/contact" className="underline">
          Contact us
        </Link>{" "}
        and we&apos;ll help you reset it.
      </p>
    </form>
  );
}

export function SignupForm({ initialRole }: { initialRole: SignupRole }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: initialRole });
  const { busy, error, submit } = useSubmit("/api/auth/signup");
  const set = (key: "name" | "email" | "phone" | "password") => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(form);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <fieldset>
        <legend className="label">I am a…</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SIGNUP_ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-xl border p-3 transition-colors sm:last:odd:col-span-2 ${
                form.role === r.value ? "border-forest bg-sage-soft" : "border-line bg-white hover:border-moss/50"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={form.role === r.value}
                onChange={() => setForm({ ...form, role: r.value })}
                className="sr-only"
              />
              <span className="block text-sm font-semibold text-ink">{r.label}</span>
              <span className="block text-xs text-muted">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="name" className="label">
          Full name {form.role === "builder" && <span className="text-muted">(your name — company details come next)</span>}
        </label>
        <input id="name" autoComplete="name" className="input" value={form.name} onChange={set("name")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Phone
          </label>
          <input id="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" className="input" value={form.phone} onChange={set("phone")} />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password <span className="text-muted">(at least 8 characters)</span>
        </label>
        <input id="password" type="password" autoComplete="new-password" className="input" value={form.password} onChange={set("password")} />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
