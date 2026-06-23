"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Save, Info } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { ABOUT_FIELDS, type AboutContent } from "@/lib/pages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export default function PagesPage() {
  const [about, setAbout] = React.useState<Partial<AboutContent> | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    api
      .get<{ data: { value: Partial<AboutContent> } }>("/api/admin/settings/page:about")
      .then((res) => {
        if (active) setAbout(res.data.value ?? {});
      })
      .catch((err) => {
        if (!(err instanceof ApiError && err.status === 404)) {
          toast.error(err instanceof ApiError ? err.message : "Failed to load page content");
        }
        if (active) setAbout({});
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    if (!about) return;
    setSaving(true);
    try {
      await api.put("/api/admin/settings/page:about", { value: about });
      toast.success("Page content saved — site updates within a minute");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!about) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const set = (name: keyof AboutContent, value: string) =>
    setAbout((prev) => ({ ...prev, [name]: value }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Pages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Edit the copy on your public pages. Blank fields keep the built-in default.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Contact details and social links are in{" "}
          <Link href="/admin/branding" className="font-medium text-foreground hover:underline">
            Branding &amp; identity
          </Link>
          ; the homepage hero is in{" "}
          <Link href="/admin/settings" className="font-medium text-foreground hover:underline">
            Homepage &amp; contact
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            About page
          </h2>
          <Link
            href="/about"
            target="_blank"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            View page ↗
          </Link>
        </div>
        <div className="grid gap-4">
          {ABOUT_FIELDS.map((f) => (
            <div key={f.name} className="flex flex-col gap-2">
              <Label htmlFor={f.name}>{f.label}</Label>
              {f.multiline ? (
                <Textarea
                  id={f.name}
                  value={about[f.name] ?? ""}
                  placeholder="Leave blank to use the default"
                  onChange={(e) => set(f.name, e.target.value)}
                />
              ) : (
                <Input
                  id={f.name}
                  value={about[f.name] ?? ""}
                  placeholder="Leave blank to use the default"
                  onChange={(e) => set(f.name, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
