"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, Pin } from "lucide-react";

import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type Notice = {
  id: string;
  title: string;
  category: string;
  pinned: boolean;
  publishedAt: string;
};

const SEEN_KEY = "collegeos_notices_seen";

function getSeen(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(SEEN_KEY) ?? 0);
}

/**
 * Notification bell for the portal topbar. Shows the count of notices newer than
 * the user's last visit (tracked in localStorage - no schema change), with a
 * dropdown of recent announcements. Opening it marks everything as seen.
 */
export function NotificationBell() {
  const [notices, setNotices] = React.useState<Notice[]>([]);
  const [seen, setSeen] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSeen(getSeen());
    api
      .get<{ data: Notice[] }>("/api/portal/notices")
      .then((res) => setNotices(res.data))
      .catch(() => {});
  }, []);

  // Close on outside click.
  React.useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const unread = notices.filter(
    (n) => new Date(n.publishedAt).getTime() > seen
  ).length;

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      // Mark all as seen the moment the panel opens.
      const now = Date.now();
      localStorage.setItem(SEEN_KEY, String(now));
      setSeen(now);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
        onClick={toggle}
        className="relative grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[0.6rem] font-semibold leading-4 text-destructive-foreground">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-border bg-card shadow-lift">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            <Link
              href="/zone/notices"
              onClick={() => setOpen(false)}
              className="text-xs text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {notices.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {notices.slice(0, 6).map((n) => (
                <li key={n.id} className="border-b border-border last:border-0">
                  <Link
                    href="/zone/notices"
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-accent/50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {n.pinned && (
                        <Badge variant="gold" className="px-2 py-0">
                          <Pin className="size-3" />
                        </Badge>
                      )}
                      <Badge variant="muted" className="px-2 py-0">
                        {n.category}
                      </Badge>
                      <span className="ml-auto text-[0.7rem] text-muted-foreground">
                        {new Date(n.publishedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                    <span className="line-clamp-2 text-sm font-medium">{n.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
