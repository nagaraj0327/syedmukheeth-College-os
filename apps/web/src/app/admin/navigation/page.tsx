"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Save, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

import { api, ApiError } from "@/lib/api-client";
import {
  defaultNavigation,
  parseNavigation,
  type Navigation,
  type NavItem,
} from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ItemRows({
  items,
  onChange,
}: {
  items: NavItem[];
  onChange: (items: NavItem[]) => void;
}) {
  const update = (i: number, patch: Partial<NavItem>) =>
    onChange(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            value={item.label}
            placeholder="Label"
            className="flex-1"
            onChange={(e) => update(i, { label: e.target.value })}
          />
          <Input
            value={item.href}
            placeholder="/path or https://"
            className="flex-1"
            onChange={(e) => update(i, { href: e.target.value })}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Move up"
            disabled={i === 0}
            onClick={() => onChange(move(items, i, i - 1))}
          >
            <ArrowUp className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Move down"
            disabled={i === items.length - 1}
            onClick={() => onChange(move(items, i, i + 1))}
          >
            <ArrowDown className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onChange(items.filter((_, idx) => idx !== i))}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => onChange([...items, { label: "", href: "" }])}
      >
        <Plus className="size-4" /> Add link
      </Button>
    </div>
  );
}

export default function NavigationPage() {
  const [nav, setNav] = React.useState<Navigation | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    api
      .get<{ data: { value: unknown } }>("/api/admin/settings/navigation")
      .then((res) => {
        if (active) setNav(parseNavigation(res.data.value));
      })
      .catch((err) => {
        if (!(err instanceof ApiError && err.status === 404)) {
          toast.error(err instanceof ApiError ? err.message : "Failed to load navigation");
        }
        if (active) setNav(defaultNavigation);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    if (!nav) return;
    setSaving(true);
    try {
      // Drop empty rows before saving.
      const clean: Navigation = {
        mainNav: nav.mainNav.filter((i) => i.label && i.href),
        footerNav: nav.footerNav
          .map((g) => ({ ...g, links: g.links.filter((i) => i.label && i.href) }))
          .filter((g) => g.title),
      };
      await api.put("/api/admin/settings/navigation", { value: clean });
      setNav(clean);
      toast.success("Navigation saved — site updates within a minute");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (!nav) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const setFooterGroup = (i: number, patch: Partial<(typeof nav.footerNav)[number]>) =>
    setNav({
      ...nav,
      footerNav: nav.footerNav.map((g, idx) => (idx === i ? { ...g, ...patch } : g)),
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Navigation</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Control the header menu and footer link columns.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Header menu
        </h2>
        <div className="mt-4">
          <ItemRows items={nav.mainNav} onChange={(mainNav) => setNav({ ...nav, mainNav })} />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Footer columns
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              setNav({ ...nav, footerNav: [...nav.footerNav, { title: "", links: [] }] })
            }
          >
            <Plus className="size-4" /> Add column
          </Button>
        </div>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          {nav.footerNav.map((group, gi) => (
            <div key={gi} className="flex flex-col gap-3 rounded-xl border border-border p-4">
              <div className="flex items-end gap-2">
                <div className="flex flex-1 flex-col gap-2">
                  <Label>Column title</Label>
                  <Input
                    value={group.title}
                    placeholder="e.g. Academics"
                    onChange={(e) => setFooterGroup(gi, { title: e.target.value })}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove column"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() =>
                    setNav({
                      ...nav,
                      footerNav: nav.footerNav.filter((_, idx) => idx !== gi),
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <ItemRows
                items={group.links}
                onChange={(links) => setFooterGroup(gi, { links })}
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save changes
        </Button>
      </div>
    </div>
  );
}
