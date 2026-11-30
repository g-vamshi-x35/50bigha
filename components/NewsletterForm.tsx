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
    return <p className="text-sm text-gold">Thanks — you&apos;re subscribed.</p>;
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex gap-2">
        <input
          id="newsletter-email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-gold focus:outline-none"
        />
        <button type="submit" disabled={state === "busy"} className="btn btn-primary btn-sm">
          {state === "busy" ? "…" : "Join"}
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </form>
  );
}
