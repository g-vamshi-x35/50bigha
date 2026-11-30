"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { del, postJson } from "@/lib/client";

/**
 * A small button that calls an API route, then refreshes the page.
 * `method: "DELETE"` asks for confirmation first.
 */
export default function ActionButton({
  url,
  method = "POST",
  body,
  confirm: confirmText,
  className = "btn btn-outline btn-sm",
  children,
}: {
  url: string;
  method?: "POST" | "PATCH" | "DELETE";
  body?: unknown;
  confirm?: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError("");
    const res = method === "DELETE" ? await del(url) : await postJson(url, body ?? {}, method);
    setBusy(false);
    if (res.error) setError(res.error);
    else router.refresh();
  };

  return (
    <span className="inline-flex flex-col">
      <button type="button" onClick={run} disabled={busy} className={className}>
        {busy ? "…" : children}
      </button>
      {error && <span className="mt-1 text-xs text-red-600">{error}</span>}
    </span>
  );
}
