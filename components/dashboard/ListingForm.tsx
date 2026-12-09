"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import ImagePicker, { uploadPickedImages, useImagePicker } from "./ImagePicker";
import { sendForm } from "@/lib/client";
import { BUILT_CATEGORIES, CATEGORY_GROUPS, FACINGS, formatPrice, OWNERSHIP_TYPES } from "@/lib/constants";
import type { ListingPurpose, Property, PropertyCategory } from "@/types";

type Initial = Partial<Property> & { contactName: string; contactPhone: string };

/** Add / edit a property listing. */
export default function ListingForm({ initial, propertyId }: { initial: Initial; propertyId?: string }) {
  const router = useRouter();
  const picker = useImagePicker(initial.images ?? []);
  const [purpose, setPurpose] = useState<ListingPurpose>(initial.purpose ?? "sale");
  const [category, setCategory] = useState<PropertyCategory>(initial.category ?? "House");
  const [price, setPrice] = useState(initial.price ? String(initial.price) : "");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  const built = BUILT_CATEGORIES.includes(category);
  const priceNum = Number(price.replace(/,/g, ""));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (picker.keep.length + picker.files.length === 0) {
      setError("Add at least one photo of the property.");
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
    const res = propertyId
      ? await sendForm(`/api/properties/${propertyId}`, fd, "PATCH")
      : await sendForm("/api/properties", fd);
    if (res.error) {
      setError(res.error);
      setBusy(false);
      return;
    }
    router.push("/dashboard?saved=1");
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <section className="card space-y-5 p-6">
        <h2 className="text-2xl text-ink">Basic details</h2>
        <fieldset>
          <legend className="label">I want to</legend>
          <div className="flex gap-2">
            {(["sale", "rent"] as const).map((v) => (
              <label
                key={v}
                className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium ${
                  purpose === v ? "border-forest bg-sage-soft text-ink" : "border-line text-muted"
                }`}
              >
                <input type="radio" name="purpose" value={v} checked={purpose === v} onChange={() => setPurpose(v)} className="sr-only" />
                {v === "sale" ? "Sell" : "Rent out"}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="label">
              Property type
            </label>
            <select
              id="category"
              name="category"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value as PropertyCategory)}
            >
              {CATEGORY_GROUPS.map((g) => (
                <optgroup key={g.key} label={g.label}>
                  {g.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="title" className="label">
              Title
            </label>
            <input id="title" name="title" className="input" defaultValue={initial.title} placeholder="e.g. 2 BHK house near court" />
          </div>
          <div>
            <label htmlFor="price" className="label">
              {purpose === "rent" ? "Monthly rent (₹)" : "Price (₹)"}
            </label>
            <input
              id="price"
              name="price"
              inputMode="numeric"
              className="input"
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/[^\d,]/g, ""))}
              placeholder={purpose === "rent" ? "e.g. 12000" : "e.g. 3500000"}
            />
            {priceNum > 0 && <p className="mt-1 text-xs text-forest">= {formatPrice(priceNum, purpose)}</p>}
          </div>
          <div>
            <label htmlFor="areaSqft" className="label">
              Area (sqft)
            </label>
            <input id="areaSqft" name="areaSqft" inputMode="numeric" className="input" defaultValue={initial.areaSqft || ""} placeholder="e.g. 1200" />
          </div>
          {built && (
            <>
              <div>
                <label htmlFor="bedrooms" className="label">
                  Bedrooms
                </label>
                <input id="bedrooms" name="bedrooms" inputMode="numeric" className="input" defaultValue={initial.bedrooms ?? ""} />
              </div>
              <div>
                <label htmlFor="bathrooms" className="label">
                  Bathrooms
                </label>
                <input id="bathrooms" name="bathrooms" inputMode="numeric" className="input" defaultValue={initial.bathrooms ?? ""} />
              </div>
            </>
          )}
          <div>
            <label htmlFor="facing" className="label">
              Facing <span className="text-muted">(optional)</span>
            </label>
            <select id="facing" name="facing" className="input" defaultValue={initial.facing ?? ""}>
              {FACINGS.map((f) => (
                <option key={f} value={f}>
                  {f || "Not specified"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ownership" className="label">
              Ownership <span className="text-muted">(optional)</span>
            </label>
            <select id="ownership" name="ownership" className="input" defaultValue={initial.ownership ?? ""}>
              {OWNERSHIP_TYPES.map((o) => (
                <option key={o} value={o}>
                  {o || "Not specified"}
                </option>
              ))}
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate">
          <input type="checkbox" name="parking" defaultChecked={initial.parking} className="h-4 w-4 accent-[#d4af37]" />
          Parking available
        </label>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-2xl text-ink">Location</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="locality" className="label">
              Locality / area
            </label>
            <input id="locality" name="locality" className="input" defaultValue={initial.locality} placeholder="e.g. Shankar Nagar" />
          </div>
          <div>
            <label htmlFor="city" className="label">
              City
            </label>
            <input id="city" name="city" className="input" defaultValue={initial.city ?? "Raipur"} />
          </div>
          <div>
            <label htmlFor="district" className="label">
              District <span className="text-muted">(optional)</span>
            </label>
            <input id="district" name="district" className="input" defaultValue={initial.district ?? "Raipur"} />
          </div>
          <div>
            <label htmlFor="state" className="label">
              State
            </label>
            <input id="state" name="state" className="input" defaultValue={initial.state ?? "Chhattisgarh"} />
          </div>
        </div>
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-2xl text-ink">Description & photos</h2>
        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            className="input resize-y"
            defaultValue={initial.description}
            placeholder="e.g. Ready to move house with water and electricity, 5 min from the main road…"
          />
        </div>
        <div>
          <label htmlFor="amenities" className="label">
            Amenities <span className="text-muted">(optional, separate with commas)</span>
          </label>
          <input
            id="amenities"
            name="amenities"
            className="input"
            defaultValue={initial.amenities?.join(", ")}
            placeholder="e.g. Water supply, Power backup, Gated"
          />
        </div>
        <ImagePicker
          picker={picker}
          hint="Front view, living room, bedroom, kitchen, bathroom and the road. The first photo is the cover."
        />
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-2xl text-ink">Contact shown to buyers</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contactName" className="label">
              Contact name
            </label>
            <input id="contactName" name="contactName" className="input" defaultValue={initial.contactName} />
          </div>
          <div>
            <label htmlFor="contactPhone" className="label">
              Contact phone
            </label>
            <input id="contactPhone" name="contactPhone" type="tel" className="input" defaultValue={initial.contactPhone} />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? progress || "Saving…" : propertyId ? "Save & send for review" : "Submit for review"}
        </button>
        <p className="text-sm text-muted">Our team checks every listing before it goes live.</p>
      </div>
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
