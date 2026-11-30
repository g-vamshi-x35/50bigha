"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { postJson } from "@/lib/client";

interface Props {
  /** Where the enquiry goes; omit all three for the general contact form. */
  propertyId?: string;
  builderId?: string;
  projectId?: string;
  defaults?: { name?: string; email?: string; phone?: string };
  defaultMessage?: string;
  submitLabel?: string;
}

export default function EnquiryForm({
  propertyId,
  builderId,
  projectId,
  defaults = {},
  defaultMessage = "",
  submitLabel = "Send enquiry",
}: Props) {
  const [form, setForm] = useState({
    name: defaults.name ?? "",
    email: defaults.email ?? "",
    phone: defaults.phone ?? "",
    message: defaultMessage,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await postJson("/api/enquiries", { ...form, propertyId, builderId, projectId });
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <CheckCircle2 className="mx-auto text-emerald-600" size={28} />
        <p className="mt-2 font-medium text-emerald-900">Your message has been sent.</p>
        <p className="mt-1 text-sm text-emerald-800">You&apos;ll get a call or email back soon.</p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm({ ...form, message: defaultMessage });
          }}
          className="mt-3 text-xs font-semibold uppercase tracking-wider text-emerald-800 underline"
        >
          Send another
        </button>
      </div>
    );
  }

  const idp = propertyId ?? builderId ?? "contact";
  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <div>
        <label htmlFor={`${idp}-name`} className="label">
          Your name
        </label>
        <input id={`${idp}-name`} className="input" value={form.name} onChange={set("name")} autoComplete="name" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idp}-phone`} className="label">
            Phone
          </label>
          <input id={`${idp}-phone`} type="tel" className="input" value={form.phone} onChange={set("phone")} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor={`${idp}-email`} className="label">
            Email
          </label>
          <input id={`${idp}-email`} type="email" className="input" value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor={`${idp}-message`} className="label">
          Message
        </label>
        <textarea id={`${idp}-message`} rows={4} className="input resize-y" value={form.message} onChange={set("message")} />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <button type="submit" disabled={busy} className="btn btn-primary w-full">
        {busy ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
