"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ImagePicker, { uploadPickedImages, useImagePicker } from "./ImagePicker";
import { sendForm } from "@/lib/client";
import { STAGE_LABELS } from "@/lib/constants";
import type { BuilderProject } from "@/types";

/** Builder adds / edits a project with photos. */
export default function ProjectForm({ initial, projectId }: { initial?: BuilderProject; projectId?: string }) {
  const router = useRouter();
  const picker = useImagePicker(initial?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (picker.keep.length + picker.files.length === 0) {
      setError("Add at least one photo of the project.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const uploadError = await uploadPickedImages(fd, picker, {
      onProgress: (done, total) => setProgress(total && done < total ? `Uploading photo ${done + 1} of ${total}…` : ""),
    });
    if (uploadError) {
      setError(uploadError);
      setBusy(false);
      return;
    }
    const res = projectId
      ? await sendForm(`/api/builder/projects/${projectId}`, fd, "PATCH")
      : await sendForm("/api/builder/projects", fd);
    if (res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    router.push("/dashboard?saved=1");
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className="label">
            Project name
          </label>
          <input id="title" name="title" className="input" defaultValue={initial?.title} placeholder="e.g. Green Valley Residency" />
        </div>
        <div>
          <label htmlFor="stage" className="label">
            Stage
          </label>
          <select id="stage" name="stage" className="input" defaultValue={initial?.stage ?? "completed"}>
            {Object.entries(STAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="location" className="label">
            Location
          </label>
          <input id="location" name="location" className="input" defaultValue={initial?.location} placeholder="e.g. Kamal Vihar, Raipur" />
        </div>
        <div>
          <label htmlFor="completionYear" className="label">
            Completion year <span className="text-muted">(optional)</span>
          </label>
          <input id="completionYear" name="completionYear" inputMode="numeric" maxLength={4} className="input" defaultValue={initial?.completionYear} placeholder="e.g. 2024" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="priceRange" className="label">
            Price range <span className="text-muted">(optional)</span>
          </label>
          <input id="priceRange" name="priceRange" className="input" defaultValue={initial?.priceRange} placeholder="e.g. ₹35 Lakh – ₹70 Lakh" />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          className="input resize-y"
          defaultValue={initial?.description}
          placeholder="Number of units, unit types, amenities, approvals…"
        />
      </div>
      <ImagePicker picker={picker} hint="Real photos of the project. The first photo is the cover." />
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? progress || "Saving…" : projectId ? "Save & send for review" : "Submit for review"}
      </button>
    </form>
  );
}
