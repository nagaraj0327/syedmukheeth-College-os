"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import { defaultSiteConfig, type SiteConfig } from "@/lib/branding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/admin/image-upload";

function Text({
  label,
  value,
  onChange,
  placeholder,
  help,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  help?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {help && <span className="text-xs text-muted-foreground">{help}</span>}
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
  fallback,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  fallback: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} swatch`}
          value={value || fallback}
          onChange={(e) => onChange(e.target.value)}
          className="size-11 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <Input
          value={value}
          placeholder={`Default (${fallback})`}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

export default function BrandingPage() {
  const [config, setConfig] = React.useState<SiteConfig | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    api
      .get<{ data: { value: Partial<SiteConfig> } }>("/api/admin/settings/branding")
      .then((res) => {
        if (active) setConfig({ ...defaultSiteConfig, ...res.data.value, contact: { ...defaultSiteConfig.contact, ...res.data.value.contact }, social: { ...defaultSiteConfig.social, ...res.data.value.social } });
      })
      .catch((err) => {
        // 404 = not configured yet; start from the bundled defaults.
        if (err instanceof ApiError && err.status === 404) {
          if (active) setConfig({ ...defaultSiteConfig });
        } else {
          toast.error(err instanceof ApiError ? err.message : "Failed to load branding");
          if (active) setConfig({ ...defaultSiteConfig });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function set<K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) {
    setConfig((prev) => (prev ? { ...prev, [key]: value } : prev));
  }
  function setContact(key: keyof SiteConfig["contact"], value: string) {
    setConfig((prev) => (prev ? { ...prev, contact: { ...prev.contact, [key]: value } } : prev));
  }
  function setSocial(key: keyof SiteConfig["social"], value: string) {
    setConfig((prev) => (prev ? { ...prev, social: { ...prev.social, [key]: value } } : prev));
  }

  async function handleSave() {
    if (!config) return;
    setSaving(true);
    try {
      await api.put("/api/admin/settings/branding", { value: config });
      toast.success("Branding saved — public site updates within a minute");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!config) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const primary = config.primaryColor || "var(--primary)";
  const accent = config.accentColor || "var(--gold)";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Branding &amp; identity</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Make the public site your own — name, logo, colors, and contact details.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>

      {/* Live preview */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Live preview
        </h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-border">
          <div className="flex items-center justify-between gap-4 border-b border-border bg-background px-5 py-3">
            <div className="flex items-center gap-2.5">
              {config.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={config.logoUrl} alt="" className="size-9 rounded-xl object-contain" />
              ) : (
                <span
                  className="grid size-9 place-items-center rounded-xl font-serif text-lg font-semibold text-white"
                  style={{ backgroundColor: primary }}
                >
                  {(config.shortName.charAt(0) || "C").toUpperCase()}
                </span>
              )}
              <span className="flex flex-col leading-none">
                <span className="font-serif text-base font-semibold">{config.shortName}</span>
                <span className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {config.logoCaption}
                </span>
              </span>
            </div>
            <span
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-white"
              style={{ backgroundColor: primary }}
            >
              Apply now
            </span>
          </div>
          <div className="bg-muted/40 px-5 py-4">
            <p className="text-sm font-medium">{config.collegeName}</p>
            <p className="text-sm text-muted-foreground">{config.tagline}</p>
            <span
              className="mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium"
              style={{ backgroundColor: accent, color: "#3a2e00" }}
            >
              Accent
            </span>
          </div>
        </div>
      </div>

      <Section title="Identity">
        <Text label="College name" value={config.collegeName} onChange={(v) => set("collegeName", v)} />
        <Text label="Short name" value={config.shortName} onChange={(v) => set("shortName", v)} help="Shown in the logo lockup" />
        <Text label="Logo caption" value={config.logoCaption} onChange={(v) => set("logoCaption", v)} placeholder="e.g. Institute of Tech" />
        <Text label="Established" value={config.established} onChange={(v) => set("established", v)} />
        <div className="sm:col-span-2">
          <Text label="Tagline" value={config.tagline} onChange={(v) => set("tagline", v)} />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Label>Description</Label>
          <Textarea value={config.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <Text label="Accreditation" value={config.accreditation} onChange={(v) => set("accreditation", v)} />
        <Text label="Site URL" value={config.url} onChange={(v) => set("url", v)} placeholder="https://..." />
      </Section>

      <Section title="Logo & favicon">
        <ImageUpload
          label="Logo"
          value={config.logoUrl}
          onChange={(v) => set("logoUrl", v)}
          help="Square image works best. Leave empty to use the lettermark."
        />
        <ImageUpload
          label="Favicon"
          value={config.faviconUrl}
          onChange={(v) => set("faviconUrl", v)}
          help="Small icon shown in the browser tab."
        />
      </Section>

      <Section title="Brand colors">
        <ColorField label="Primary" value={config.primaryColor} onChange={(v) => set("primaryColor", v)} fallback="#3b2fa0" />
        <ColorField label="Accent" value={config.accentColor} onChange={(v) => set("accentColor", v)} fallback="#e3b341" />
      </Section>

      <Section title="Contact">
        <Text label="Email" value={config.contact.email} onChange={(v) => setContact("email", v)} />
        <Text label="Phone" value={config.contact.phone} onChange={(v) => setContact("phone", v)} />
        <div className="sm:col-span-2">
          <Text label="Address" value={config.contact.address} onChange={(v) => setContact("address", v)} />
        </div>
      </Section>

      <Section title="Social links">
        <Text label="Twitter / X" value={config.social.twitter} onChange={(v) => setSocial("twitter", v)} />
        <Text label="LinkedIn" value={config.social.linkedin} onChange={(v) => setSocial("linkedin", v)} />
        <Text label="Instagram" value={config.social.instagram} onChange={(v) => setSocial("instagram", v)} />
        <Text label="YouTube" value={config.social.youtube} onChange={(v) => setSocial("youtube", v)} />
      </Section>

      <div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>
    </div>
  );
}
