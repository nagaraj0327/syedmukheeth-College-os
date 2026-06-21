"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

type Json = Record<string, string>;

const heroFields: { key: string; label: string; textarea?: boolean }[] = [
  { key: "eyebrow", label: "Eyebrow / accreditation" },
  { key: "title", label: "Headline" },
  { key: "subtitle", label: "Subtitle", textarea: true },
  { key: "primaryCtaLabel", label: "Primary button label" },
  { key: "primaryCtaHref", label: "Primary button link" },
  { key: "secondaryCtaLabel", label: "Secondary button label" },
  { key: "secondaryCtaHref", label: "Secondary button link" },
  { key: "imageUrl", label: "Hero image URL" },
];

const contactFields: { key: string; label: string; textarea?: boolean }[] = [
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Address", textarea: true },
];

function SettingCard({
  title,
  description,
  settingKey,
  fields,
  initial,
}: {
  title: string;
  description: string;
  settingKey: string;
  fields: { key: string; label: string; textarea?: boolean }[];
  initial: Json;
}) {
  const [values, setValues] = React.useState<Json>(initial);
  const [saving, setSaving] = React.useState(false);

  async function save() {
    setSaving(true);
    try {
      await api.put(`/api/admin/settings/${settingKey}`, { value: values });
      toast.success(`${title} saved`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={`flex flex-col gap-2 ${f.textarea ? "sm:col-span-2" : ""}`}>
            <Label htmlFor={`${settingKey}-${f.key}`}>{f.label}</Label>
            {f.textarea ? (
              <Textarea
                id={`${settingKey}-${f.key}`}
                value={values[f.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              />
            ) : (
              <Input
                id={`${settingKey}-${f.key}`}
                value={values[f.key] ?? ""}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              />
            )}
          </div>
        ))}
      </div>
      <div>
        <Button onClick={save} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save {title.toLowerCase()}
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [data, setData] = React.useState<Record<string, Json> | null>(null);

  React.useEffect(() => {
    api
      .get<{ data: { key: string; value: Json }[] }>("/api/admin/settings")
      .then((res) => {
        const map: Record<string, Json> = {};
        for (const s of res.data) map[s.key] = s.value ?? {};
        setData(map);
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : "Failed to load settings");
        setData({});
      });
  }, []);

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Homepage &amp; contact</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Edit the hero section and contact details shown across the site.
        </p>
      </div>

      {data === null ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          <SettingCard
            title="Hero section"
            description="The headline area at the top of the homepage."
            settingKey="hero"
            fields={heroFields}
            initial={data.hero ?? {}}
          />
          <SettingCard
            title="Contact details"
            description="Used in the footer, contact page, and structured data."
            settingKey="contact"
            fields={contactFields}
            initial={data.contact ?? {}}
          />
        </>
      )}
    </div>
  );
}
