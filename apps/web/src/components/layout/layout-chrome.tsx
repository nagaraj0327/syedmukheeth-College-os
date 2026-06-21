"use client";

import { usePathname } from "next/navigation";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ChatWidget } from "@/components/assistant/chat-widget";

/**
 * Renders the public header/footer for marketing pages, but not for the
 * admin CMS (which has its own shell).
 */
export function LayoutChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The admin CMS and the student/faculty portal each render their own shell.
  const hasOwnShell =
    pathname?.startsWith("/admin") || pathname?.startsWith("/zone");

  if (hasOwnShell) return <>{children}</>;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="min-h-screen">
        {children}
      </main>
      <SiteFooter />
      <ChatWidget />
    </>
  );
}
