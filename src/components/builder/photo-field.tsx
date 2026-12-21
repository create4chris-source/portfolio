"use client";

/* eslint-disable @next/next/no-img-element */
import { smallButton, TextField } from "@/components/builder/fields";
import type { Form } from "@/components/builder/form";
import { cn, withBase } from "@/lib/utils";
import { ImagePlus, X } from "lucide-react";
import { useId, useState } from "react";

const MAX_SIDE = 1400;

/** Shrinks a photo in the browser. Phone photos are often 5 MB or more; this makes them about 200 KB. */
async function shrink(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

/** "Book cover (final)" -> "/book-cover-final.jpg", with a number added when that name is taken. */
function freePath(name: string, taken: (path: string) => boolean) {
  const base = name.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().toLowerCase().replace(/[\s_-]+/g, "-").slice(0, 40).replace(/^-|-$/g, "") || "picture";
  let path = `/${base}.jpg`;
  for (let n = 2; taken(path); n++) path = `/${base}-${n}.jpg`;
  return path;
}

/** Pick a photo from the phone, or type a file name or link. */
export function PhotoField({ form, label, name, value, onChange, hint }: { form: Form; label: string; name: string; value?: string; onChange: (path: string) => void; hint?: string }) {
  const id = useId();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const src = value && (form.photos[value] ?? (/^(https?:|\/samples\/)/.test(value) ? withBase(value) : undefined));

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const data = await shrink(file);
      const reuse = value && value in form.photos ? value : undefined;
      const path = reuse ?? freePath(name, (p) => p in form.photos);
      form.addPhoto(path, data);
      onChange(path);
    } catch {
      setError("Your browser can't open that picture. Try a JPG or PNG, or a screenshot of it.");
    }
    setBusy(false);
  };

  return (
    <div className="grid gap-2">
      <p id={`${id}-label`} className="text-sm font-medium">
        {label}
      </p>
      <div className="flex items-center gap-4">
        {src && <img src={src} alt="" className="size-20 flex-none rounded-lg border object-cover" />}
        <div className="flex flex-wrap gap-2">
          <label className={cn(smallButton, "cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring")}>
            <ImagePlus className="size-4" aria-hidden="true" />
            <span>{busy ? "Preparing…" : value ? "Change picture" : "Choose picture"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-labelledby={`${id}-label`}
              className="sr-only"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
          {value && (
            <button type="button" className={smallButton} onClick={() => onChange("")} aria-label={`Remove: ${label}`}>
              <X className="size-4" aria-hidden="true" /> Remove
            </button>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <details className="text-sm">
        <summary className="w-fit cursor-pointer py-1 text-muted-foreground underline underline-offset-4">Use a link or file name instead</summary>
        <div className="pt-2">
          <TextField label={`${label}: link or file name`} type="url" placeholder="https://… or /photo.jpg" value={value} onChange={onChange} />
        </div>
      </details>
    </div>
  );
}
