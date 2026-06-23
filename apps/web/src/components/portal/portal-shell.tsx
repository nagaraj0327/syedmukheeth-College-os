"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  GraduationCap,
  Bell,
  Briefcase,
  Users,
  BookOpen,
  LogOut,
  Loader2,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/portal/notification-bell";
import {
  usePortalAuth,
  roleLabel,
  type PortalRole,
} from "@/components/portal/auth-provider";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: PortalRole[]; // omitted = visible to all roles
};

const NAV: NavItem[] = [
  { label: "Dashboard", href: "/zone", icon: LayoutDashboard },
  { label: "Attendance", href: "/zone/attendance", icon: CalendarCheck, roles: ["STUDENT", "FACULTY", "HOD"] },
  { label: "Results", href: "/zone/results", icon: GraduationCap, roles: ["STUDENT"] },
  { label: "Courses", href: "/zone/courses", icon: BookOpen, roles: ["STUDENT", "FACULTY", "HOD"] },
  { label: "Notices", href: "/zone/notices", icon: Bell },
  { label: "Placements", href: "/zone/placements", icon: Briefcase, roles: ["STUDENT", "PLACEMENT_OFFICER"] },
  { label: "My Students", href: "/zone/students", icon: Users, roles: ["FACULTY", "HOD"] },
];

/**
 * Protected shell for the student/faculty portal. Redirects to `/login` when
 * unauthenticated and renders a role-aware sidebar + topbar around the page.
 */
export function PortalShell({ children }: { children: React.ReactNode }) {
  const { user, status, logout } = usePortalAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status !== "authenticated" || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-muted/30">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const items = NAV.filter((i) => !i.roles || i.roles.includes(user.role));

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Topbar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-md sm:px-6">
        <Logo />
        <div className="flex items-center gap-3">
          <div className="hidden flex-col items-end sm:flex">
            <span className="text-sm font-medium leading-none">{user.name}</span>
            <span className="text-xs text-muted-foreground">{roleLabel[user.role]}</span>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {user.name.charAt(0)}
          </span>
          <NotificationBell />
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={logout} aria-label="Sign out">
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        {/* Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-22 flex flex-col gap-1">
            {items.map((item) => {
              const active =
                item.href === "/zone"
                  ? pathname === "/zone"
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="size-4" />
              Back to site
            </Link>
          </nav>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
