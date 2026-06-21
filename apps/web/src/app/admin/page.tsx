"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { api } from "@/lib/api-client";
import { resources } from "@/lib/admin/resources";
import { useAdminAuth } from "@/components/admin/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { user } = useAdminAuth();
  const [counts, setCounts] = React.useState<Record<string, number> | null>(null);

  React.useEffect(() => {
    let active = true;
    Promise.all(
      resources.map((r) =>
        api
          .get<{ data: unknown[] }>(r.endpoint)
          .then((res) => [r.key, res.data.length] as const)
          .catch(() => [r.key, 0] as const)
      )
    ).then((entries) => {
      if (active) setCounts(Object.fromEntries(entries));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">
          Welcome back, {user?.name?.split(" ")[0] ?? "Admin"}
        </h1>
        <p className="text-muted-foreground">
          Manage your institute&apos;s content. Changes go live within the
          revalidation window.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {resources.map((r) => {
          const Icon = r.icon;
          return (
            <Link
              key={r.key}
              href={`/admin/${r.key}`}
              className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  {counts ? (
                    <span className="font-serif text-2xl font-semibold">
                      {counts[r.key] ?? 0}
                    </span>
                  ) : (
                    <Skeleton className="h-7 w-8" />
                  )}
                  <span className="text-sm font-medium">{r.label}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {r.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 className="text-lg font-semibold">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/admin/news/new"><Plus className="size-4" /> Add news</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/events/new"><Plus className="size-4" /> Add event</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/settings">Edit homepage</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
