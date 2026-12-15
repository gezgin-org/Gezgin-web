"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  folder?: string;
  maxDimension?: number;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function convertToWebP(
  file: File,
  maxDimension = 1920,
  quality = 0.9
): Promise<{ file: File; converted: boolean }> {
  // Skip conversion if already WebP, SVG, or animated GIF
  if (
    file.type === "image/webp" ||
    file.type === "image/svg+xml" ||
    file.type === "image/gif"
  ) {
    return { file, converted: false };
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to decode image"));
      image.src = objectUrl;
    });

    let { naturalWidth: width, naturalHeight: height } = img;
    if (width > maxDimension || height > maxDimension) {
      const scale = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      URL.revokeObjectURL(objectUrl);
      return { file, converted: false };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);
    URL.revokeObjectURL(objectUrl);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );

    if (!blob || blob.type !== "image/webp") {
      return { file, converted: false };
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const webpFile = new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });

    return { file: webpFile, converted: true };
  } catch {
    return { file, converted: false };
  }
}

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  hint,
  folder = "gezgin",
  maxDimension = 1920,
  className,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "converting" | "uploading">("idle");

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      toast.error("Image must be smaller than 12 MB.");
      return;
    }

    const originalSize = file.size;
    setStatus("converting");

    try {
      const { file: uploadFile, converted } = await convertToWebP(
        file,
        maxDimension,
        0.9
      );

      setStatus("uploading");

      const formData = new FormData();
      formData.append("file", uploadFile);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }

      onChange(json.url);
      if (converted) {
        toast.success("Converted to WebP & uploaded", {
          description: `${formatBytes(originalSize)} → ${formatBytes(uploadFile.size)}`,
        });
      } else {
        toast.success("Image uploaded to Cloudinary");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not upload image";
      toast.error(message);
    } finally {
      setStatus("idle");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const isBusy = status !== "idle";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label className="block text-xs font-medium tracking-[0.14em] text-gold-300 uppercase">
          {label}
        </label>
        {hint && (
          <span className="rounded-sm border border-gold-400/25 bg-gold-400/10 px-2 py-0.5 text-[11px] font-medium text-gold-300/90">
            {hint}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm border border-gold-400/25 bg-navy-950">
          {value ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label="Remove image"
                className="absolute top-1 right-1 rounded-sm bg-navy-950/80 p-1 text-red-400 transition hover:bg-red-600 hover:text-white cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ivory-200/35">
              <ImagePlus className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-sm border border-gold-400/40 bg-gold-400/10 px-3.5 py-2 text-xs font-semibold tracking-[0.12em] text-gold-300 uppercase transition hover:bg-gold-400 hover:text-navy-950 disabled:opacity-50 cursor-pointer"
            >
              {status === "converting" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Converting to WebP...
                </>
              ) : status === "uploading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Upload (Auto WebP)
                </>
              )}
            </button>
            <span className="text-[11px] text-ivory-200/45">
              Auto-optimized to WebP before upload
            </span>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste image URL (e.g. /images/razmir.jpg or https://res.cloudinary.com/...)"
            className="w-full rounded-sm border border-gold-400/20 bg-navy-950 px-3 py-2 text-xs text-ivory-100 placeholder:text-ivory-200/35 focus:border-gold-400 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
