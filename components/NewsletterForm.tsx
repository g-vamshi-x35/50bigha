"use client";

import { FormEvent, useState } from "react";
import { postJson } from "@/lib/client";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    setError("");
    const res = await postJson("/api/newsletter", { email });
    if (res.error) {
      setError(res.error);
      setState("idle");
      return;
    }
    setState("done");
    setEmail("");
  };

  if (state === "done") {
    return <p className="text-sm font-medium text-forest" role="status">Thanks — you&apos;re subscribed.</p>;
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex gap-2 rounded-full border border-line bg-white p-1.5 focus-within:border-moss">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink placeholder:text-muted focus:outline-none"
        />
        <button type="submit" disabled={state === "busy"} className="btn btn-primary btn-sm">
          {state === "busy" ? "…" : "Subscribe"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </form>
  );
}
