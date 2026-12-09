"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ImagePicker, { uploadPickedImages, useImagePicker } from "./ImagePicker";
import { sendForm } from "@/lib/client";
import { SERVICE_TYPES } from "@/lib/constants";
import type { BuilderProfile } from "@/types";

type Initial = Partial<BuilderProfile> & { phone: string; email: string };

/** Builder's public company profile, including logo. */
export default function CompanyForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const picker = useImagePicker(initial.logo ? [initial.logo] : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    if (!picker.files[0] && initial.logo && picker.keep.length === 0) fd.append("removeLogo", "on");
    setBusy(true);
    // Upload a new logo first (only the new file; the kept logo needs no field).
    const uploadError = await uploadPickedImages(fd, { ...picker, keep: [] }, { field: "newLogo" });
    if (uploadError) {
      setError(uploadError);
      setBusy(false);
      return;
    }
    const res = await sendForm("/api/builder/profile", fd, "PUT");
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
          <label htmlFor="companyName" className="label">
            Company name
          </label>
          <input id="companyName" name="companyName" className="input" defaultValue={initial.companyName} />
        </div>
        <div>
          <label htmlFor="experienceYears" className="label">
            Years of experience
          </label>
          <input id="experienceYears" name="experienceYears" inputMode="numeric" className="input" defaultValue={initial.experienceYears ?? ""} />
        </div>
        <div>
          <label htmlFor="city" className="label">
            City
          </label>
          <input id="city" name="city" className="input" defaultValue={initial.city ?? "Raipur"} />
        </div>
        <div>
          <label htmlFor="website" className="label">
            Website <span className="text-muted">(optional)</span>
          </label>
          <input id="website" name="website" className="input" defaultValue={initial.website} placeholder="https://" />
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Business phone
          </label>
          <input id="phone" name="phone" type="tel" className="input" defaultValue={initial.phone} />
        </div>
        <div>
          <label htmlFor="email" className="label">
            Business email
          </label>
          <input id="email" name="email" type="email" className="input" defaultValue={initial.email} />
        </div>
      </div>
      <fieldset>
        <legend className="label">Services you offer</legend>
        <div className="flex flex-wrap gap-2">
          {SERVICE_TYPES.map((s) => (
            <label key={s} className="chip-check">
              <input type="checkbox" name="services" value={s} defaultChecked={initial.services?.includes(s)} />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="about" className="label">
          About your company
        </label>
        <textarea
          id="about"
          name="about"
          rows={6}
          className="input resize-y"
          defaultValue={initial.about}
          placeholder="What you build, where, your experience, approvals and what makes you different."
        />
      </div>
      <ImagePicker label="Company logo (optional)" picker={picker} max={1} />
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn btn-primary">
        {busy ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
