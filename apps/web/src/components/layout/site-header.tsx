"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { usePortalAuth } from "@/components/portal/auth-provider";
import { useBranding, useNavigation } from "@/components/branding/branding-provider";

export function SiteHeader() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const { status, user, logout } = usePortalAuth();
  const brand = useBranding();
  const { mainNav } = useNavigation();
  const signedIn = status === "authenticated" && !!user;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while the mobile sheet is open.
  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // If the viewport grows while the sheet is open, restore normal page scroll
  // as soon as the full desktop navigation takes over.
  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1536px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-border bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-3 container-px 2xl:px-8">
        <Logo className="max-w-[calc(100%-6rem)] shrink 2xl:max-w-56" />

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 2xl:flex" aria-label="Primary">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 2xl:flex">
          <ThemeToggle />
          {signedIn ? (
            <>
              <span className="hidden items-center gap-2 pl-1 pr-1 min-[1720px]:flex">
                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {user.name.charAt(0)}
                </span>
                <span className="max-w-32 truncate text-sm font-medium">
                  {user.name.split(" ")[0]}
                </span>
              </span>
              <Button size="sm" asChild>
                <Link href="/zone">
                  My portal
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/admissions">
                  Apply now
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 2xl:hidden">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile sheet */}
      <div
        className={cn(
          "border-b border-border bg-background/95 backdrop-blur-xl transition-[max-height,opacity] duration-300 2xl:hidden",
          open
            ? "max-h-[calc(100dvh-4rem)] overflow-y-auto opacity-100"
            : "max-h-0 overflow-hidden opacity-0"
        )}
      >
        <nav
          className="flex flex-col gap-1 container-px py-4"
          aria-label="Mobile"
        >
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-base font-medium text-foreground/90 transition-colors hover:bg-accent"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 flex flex-col gap-2">
            {signedIn ? (
              <>
                <Button asChild>
                  <Link href="/zone" onClick={() => setOpen(false)}>
                    My portal
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link href="/login" onClick={() => setOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/admissions" onClick={() => setOpen(false)}>
                    Apply now
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
          <p className="mt-4 px-3 text-xs text-muted-foreground">
            {brand.contact.phone} • {brand.contact.email}
          </p>
        </nav>
      </div>
    </header>
  );
}
