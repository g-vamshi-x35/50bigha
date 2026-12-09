"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { uploadUrl } from "@/lib/constants";
import { sendForm } from "@/lib/client";

const MAX = 10;
/** Originals can be big phone photos; they are shrunk in the browser before upload. */
const MAX_MB = 25;
/** Longest side after shrinking, and the size above which photos are re-encoded. */
const MAX_SIDE = 2000;
const SHRINK_ABOVE = 1.5 * 1024 * 1024;
const UPLOAD_LIMIT = 4 * 1024 * 1024;

/** State for <ImagePicker>: existing photos to keep, plus newly chosen files. */
export function useImagePicker(existing: string[] = []) {
  const [keep, setKeep] = useState<string[]>(existing);
  const [files, setFiles] = useState<File[]>([]);
  // Photos already uploaded in an earlier attempt (e.g. the form had an error) aren't sent twice.
  const [uploaded] = useState(() => new Map<File, string>());
  return { keep, setKeep, files, setFiles, uploaded };
}

/** Keep/remove existing photos and add new ones, with previews. */
export default function ImagePicker({
  label = "Photos",
  hint,
  picker,
  max = MAX,
}: {
  label?: string;
  hint?: string;
  picker: ReturnType<typeof useImagePicker>;
  max?: number;
}) {
  const { keep, setKeep, files, setFiles } = picker;
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const total = keep.length + files.length;

  const add = (list: FileList | null) => {
    if (!list) return;
    setError("");
    const picked = Array.from(list);
    const tooBig = picked.find((f) => f.size > MAX_MB * 1024 * 1024);
    const wrongType = picked.find((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type));
    if (wrongType) setError(`"${wrongType.name}" is not a JPG, PNG or WebP image.`);
    else if (tooBig) setError(`"${tooBig.name}" is larger than ${MAX_MB} MB.`);
    const ok = picked.filter((f) => f !== tooBig && f !== wrongType && f.size <= MAX_MB * 1024 * 1024);
    const room = max - total;
    if (ok.length > room) setError(`You can add up to ${max} photo${max === 1 ? "" : "s"}.`);
    setFiles([...files, ...ok.slice(0, Math.max(room, 0))]);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <p className="label">{label}</p>
      {hint && <p className="-mt-1 mb-2 text-xs text-muted">{hint}</p>}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {keep.map((name, i) => (
          <Thumb key={name} src={uploadUrl(name)} cover={i === 0} onRemove={() => setKeep(keep.filter((k) => k !== name))} />
        ))}
        {previews.map((src, i) => (
          <Thumb
            key={src}
            src={src}
            cover={keep.length === 0 && i === 0}
            onRemove={() => setFiles(files.filter((_, j) => j !== i))}
          />
        ))}
        {total < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-moss/50 bg-sage-soft text-xs font-medium text-forest hover:bg-sage-soft"
          >
            <ImagePlus size={20} />
            Add photo{max > 1 ? "s" : ""}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={max > 1}
        onChange={(e) => add(e.target.files)}
        className="sr-only"
        aria-label={label}
        data-testid="image-input"
      />
      <p className="mt-2 text-xs text-muted">
        {total} / {max} · JPG, PNG or WebP · large photos are resized automatically
      </p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function Thumb({ src, cover, onRemove }: { src: string; cover: boolean; onRemove: () => void }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
      {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
      <img src={src} alt="" className="h-full w-full object-cover" />
      {cover && (
        <span className="absolute bottom-1 left-1 rounded bg-ink/80 px-1.5 py-0.5 text-[10px] font-semibold text-moss">
          Cover
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove photo"
        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-ink shadow hover:bg-red-50 hover:text-red-600"
      >
        <X size={14} />
      </button>
    </div>
  );
}

/**
 * Makes a photo small enough to upload: at most 2000 px on the longest side, re-saved as JPEG.
 * Small photos are sent as they are.
 */
async function shrink(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // the server will say if it isn't a real image
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= SHRINK_ABOVE) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNG areas become white, not black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  for (const quality of [0.85, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= UPLOAD_LIMIT) return blob;
  }
  return file;
}

/**
 * Uploads the picker's new photos one by one (each request stays small), then adds
 * `keepImages` and `newImages` (stored names) to the form. Returns an error message, if any.
 */
export async function uploadPickedImages(
  fd: FormData,
  picker: ReturnType<typeof useImagePicker>,
  { field = "newImages", onProgress }: { field?: string; onProgress?: (done: number, total: number) => void } = {}
): Promise<string | null> {
  picker.keep.forEach((k) => fd.append("keepImages", k));
  for (let i = 0; i < picker.files.length; i++) {
    onProgress?.(i, picker.files.length);
    const file = picker.files[i];
    const done = picker.uploaded.get(file);
    if (done) {
      fd.append(field, done);
      continue;
    }
    const body = new FormData();
    body.append("file", await shrink(file), file.name);
    const res = await sendForm<{ name: string }>("/api/uploads", body);
    if (res.error) return `"${file.name}": ${res.error}`;
    picker.uploaded.set(file, res.name!);
    fd.append(field, res.name!);
  }
  onProgress?.(picker.files.length, picker.files.length);
  return null;
}
