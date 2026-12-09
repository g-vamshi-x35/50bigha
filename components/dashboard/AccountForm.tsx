"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client";

export default function AccountForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name, phone, currentPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await postJson("/api/account", form, "PATCH");
    setBusy(false);
    if (res.error) setMessage({ ok: false, text: res.error });
    else {
      setMessage({ ok: true, text: "Saved." });
      setForm({ ...form, currentPassword: "", newPassword: "" });
      router.refresh();
    }
  };

  return (
    <form onSubmit={submit} noValidate className="card max-w-xl space-y-5 p-6">
      <div>
        <p className="label">Email</p>
        <p className="text-sm text-muted">{email}</p>
      </div>
      <div>
        <label htmlFor="acc-name" className="label">
          Name
        </label>
        <input id="acc-name" className="input" value={form.name} onChange={set("name")} />
      </div>
      <div>
        <label htmlFor="acc-phone" className="label">
          Phone
        </label>
        <input id="acc-phone" type="tel" className="input" value={form.phone} onChange={set("phone")} />
      </div>
      <fieldset className="space-y-3 border-t border-line pt-5">
        <legend className="mb-2 text-sm font-semibold text-ink">Change password (optional)</legend>
        <div>
          <label htmlFor="acc-current" className="label">
            Current password
          </label>
          <input id="acc-current" type="password" autoComplete="current-password" className="input" value={form.currentPassword} onChange={set("currentPassword")} />
        </div>
        <div>
          <label htmlFor="acc-new" className="label">
            New password
          </label>
          <input id="acc-new" type="password" autoComplete="new-password" className="input" value={form.newPassword} onChange={set("newPassword")} />
        </div>
      </fieldset>
      {message && (
        <p className={`text-sm ${message.ok ? "text-emerald-700" : "text-red-600"}`} role="status">
          {message.text}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
