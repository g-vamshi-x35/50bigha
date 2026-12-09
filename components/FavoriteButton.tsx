"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { postJson } from "@/lib/client";

export default function FavoriteButton({
  propertyId,
  initialSaved,
  signedIn,
}: {
  propertyId: string;
  initialSaved: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = async () => {
    if (!signedIn) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setError("");
    const res = await postJson<{ saved: boolean }>("/api/favorites", { propertyId });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setSaved(Boolean(res.saved));
      router.refresh();
    }
  };

  return (
    <div>
      <button type="button" onClick={toggle} disabled={busy} className="btn btn-outline w-full">
        <Heart size={15} className={saved ? "fill-current" : ""} />
        {saved ? "Saved" : "Save property"}
      </button>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
