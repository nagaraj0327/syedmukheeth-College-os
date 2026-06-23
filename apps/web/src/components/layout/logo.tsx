"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";
import { useBranding } from "@/components/branding/branding-provider";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  const brand = useBranding();
  const initial = brand.shortName.charAt(0).toUpperCase() || "C";

  return (
    <Link
      href="/"
      aria-label={`${brand.collegeName} - home`}
      className={cn("group flex items-center gap-2.5", className)}
    >
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.logoUrl}
          alt={`${brand.collegeName} logo`}
          className="size-9 rounded-xl object-contain"
        />
      ) : (
        <span className="relative grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft ring-1 ring-inset ring-white/10">
          <span className="font-serif text-lg font-semibold leading-none">
            {initial}
          </span>
          <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-gold ring-2 ring-background" />
        </span>
      )}
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-base font-semibold tracking-tight">
            {brand.shortName}
          </span>
          {brand.logoCaption && (
            <span className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {brand.logoCaption}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
