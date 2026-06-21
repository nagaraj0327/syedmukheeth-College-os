import Link from "next/link";

import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} - home`}
      className={cn("group flex items-center gap-2.5", className)}
    >
      <span className="relative grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft ring-1 ring-inset ring-white/10">
        <span className="font-serif text-lg font-semibold leading-none">V</span>
        <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-gold ring-2 ring-background" />
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-base font-semibold tracking-tight">
            {site.shortName}
          </span>
          <span className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Institute of Tech
          </span>
        </span>
      )}
    </Link>
  );
}
