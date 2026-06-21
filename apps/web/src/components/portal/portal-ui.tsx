"use client";

import * as React from "react";
import { Loader2, type LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

/** Page title + subtitle used at the top of every portal module. */
export function PortalPageHeader({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      {Icon ? (
        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
      ) : null}
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle ? (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

export function PortalLoading() {
  return (
    <div className="grid place-items-center py-20">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

export function PortalError({ message }: { message: string }) {
  return (
    <Card className="border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
      {message}
    </Card>
  );
}

/** Empty / not-yet-built state. Used for modules landing in later phases. */
export function PortalEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <h2 className="font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
    </Card>
  );
}
