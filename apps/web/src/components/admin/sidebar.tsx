"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Settings,
  Users,
  Palette,
  Navigation as NavigationIcon,
  FileText,
  Megaphone,
  ExternalLink,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { resources } from "@/lib/admin/resources";
import { Logo } from "@/components/layout/logo";

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const link = (href: string, label: string, Icon: typeof LayoutDashboard) => (
    <Link
      key={href}
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        isActive(href)
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      )}
    >
      <Icon className="size-4 shrink-0" />
      {label}
    </Link>
  );

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="px-2 pt-2">
        <Logo />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {link("/admin", "Dashboard", LayoutDashboard)}

        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
          Content
        </p>
        {resources.map((r) => link(`/admin/${r.key}`, r.label, r.icon))}

        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
          People
        </p>
        {link("/admin/users", "Users & access", Users)}
        {link("/admin/announcements", "Send announcement", Megaphone)}

        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
          Site
        </p>
        {link("/admin/branding", "Branding & identity", Palette)}
        {link("/admin/navigation", "Navigation", NavigationIcon)}
        {link("/admin/pages", "Pages", FileText)}
        {link("/admin/settings", "Homepage & contact", Settings)}
      </nav>

      <Link
        href="/"
        target="_blank"
        className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ExternalLink className="size-4" />
        View live site
      </Link>
    </div>
  );
}
