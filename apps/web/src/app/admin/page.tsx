"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Plus, ClipboardList, Users, Briefcase, Library } from "lucide-react";

import { api } from "@/lib/api-client";
import { resources } from "@/lib/admin/resources";
import { useAdminAuth } from "@/components/admin/auth-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type Overview = {
  counts: Record<string, number>;
  applicationsByStatus: Record<string, number>;
  usersByRole: Record<string, number>;
  totalUsers: number;
  openDrives: number;
};

const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-primary/10 text-primary",
  REVIEWING: "bg-gold/15 text-gold-foreground dark:text-gold",
  ACCEPTED: "bg-success/12 text-success",
  REJECTED: "bg-muted text-muted-foreground",
};

const ROLE_LABEL: Record<string, string> = {
  STUDENT: "Students",
  FACULTY: "Faculty",
  HOD: "HODs",
  PLACEMENT_OFFICER: "Placement",
  ADMIN: "Admins",
};

export default function DashboardPage() {
  const { user } = useAdminAuth();
  const [data, setData] = React.useState<Overview | null>(null);

  React.useEffect(() => {
    let active = true;
    api
      .get<{ data: Overview }>("/api/admin/stats-overview")
      .then((res) => active && setData(res.data))
      .catch(() => active && setData(null));
    return () => {
      active = false;
    };
  }, []);

  const counts = data?.counts ?? null;

  const headline = [
    { label: "Applications", value: data?.counts.applications, icon: ClipboardList, href: "/admin/applications" },
    { label: "Portal users", value: data?.totalUsers, icon: Users, href: undefined },
    { label: "Open drives", value: data?.openDrives, icon: Briefcase, href: "/admin/placement-drives" },
    { label: "Library items", value: data?.counts["library-resources"], icon: Library, href: "/admin/library-resources" },
  ];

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

      {/* Analytics band */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {headline.map((m) => {
          const Icon = m.icon;
          const card = (
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{m.label}</span>
                <Icon className="size-4 text-primary" />
              </div>
              {data ? (
                <span className="font-serif text-3xl font-semibold">{m.value ?? 0}</span>
              ) : (
                <Skeleton className="h-9 w-12" />
              )}
            </div>
          );
          return m.href ? (
            <Link key={m.label} href={m.href} className="transition-transform hover:-translate-y-0.5">
              {card}
            </Link>
          ) : (
            <div key={m.label}>{card}</div>
          );
        })}
      </div>

      {/* Breakdowns */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Applications by status</h2>
            <Link href="/admin/applications" className="text-sm font-medium text-primary hover:underline">
              Review
            </Link>
          </div>
          {data ? (
            <div className="flex flex-wrap gap-2">
              {["NEW", "REVIEWING", "ACCEPTED", "REJECTED"].map((s) => (
                <span
                  key={s}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ${STATUS_STYLE[s]}`}
                >
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                  <span className="font-serif text-base">{data.applicationsByStatus[s] ?? 0}</span>
                </span>
              ))}
            </div>
          ) : (
            <Skeleton className="h-10 w-full" />
          )}
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-semibold">Users by role</h2>
          {data ? (
            <div className="flex flex-wrap gap-4">
              {Object.entries(ROLE_LABEL).map(([role, label]) => (
                <div key={role} className="flex flex-col">
                  <span className="font-serif text-2xl font-semibold">{data.usersByRole[role] ?? 0}</span>
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          ) : (
            <Skeleton className="h-10 w-full" />
          )}
        </div>
      </div>

      {/* Content resources */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Content</h2>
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
