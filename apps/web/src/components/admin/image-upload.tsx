"use client";

import * as React from "react";
import { toast } from "sonner";
import { Upload, Loader2, X } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SignResponse = {
  data: {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    signature: string;
  };
};

/**
 * Image field with a direct-to-Cloudinary upload button plus a URL paste
 * fallback. The API mints a short-lived signature; the file uploads straight to
 * Cloudinary (never through our server). When uploads aren't configured, the
 * paste field still works.
 */
export function ImageUpload({
  label,
  value,
  onChange,
  help,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  help?: string;
}) {
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const { data: sign } = await api.post<SignResponse>("/api/admin/uploads/sign", {});
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", sign.apiKey);
      form.append("timestamp", String(sign.timestamp));
      form.append("folder", sign.folder);
      form.append("signature", sign.signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
        { method: "POST", body: form }
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.secure_url) {
        throw new Error(payload?.error?.message ?? "Upload failed");
      }
      onChange(payload.secure_url as string);
      toast.success("Image uploaded");
    } catch (err) {
      if (err instanceof ApiError && err.status === 503) {
        toast.error("Uploads aren't configured — paste an image URL instead");
      } else {
        toast.error(err instanceof Error ? err.message : "Upload failed");
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        {value ? (
          <span className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt=""
              className="size-14 rounded-lg border border-border object-contain"
            />
            <button
              type="button"
              aria-label="Remove image"
              onClick={() => onChange("")}
              className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-destructive text-destructive-foreground shadow"
            >
              <X className="size-3" />
            </button>
          </span>
        ) : (
          <span className="grid size-14 place-items-center rounded-lg border border-dashed border-border text-muted-foreground">
            <Upload className="size-5" />
          </span>
        )}

        <div className="flex flex-1 flex-col gap-2">
          <Input
            type="url"
            value={value}
            placeholder="Paste an image URL, or upload"
            onChange={(e) => onChange(e.target.value)}
          />
          <div>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              Upload
            </Button>
          </div>
        </div>
      </div>
      {help && <span className="text-xs text-muted-foreground">{help}</span>}
    </div>
  );
}
