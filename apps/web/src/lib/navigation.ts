/**
 * Editable site navigation (header + footer menus).
 *
 * Stored as the `navigation` Setting and surfaced via `/api/public/site-config`.
 * Falls back to the bundled `mainNav` / `footerNav` from `site.ts` whenever
 * unset or the API is unreachable.
 */
import { API_URL } from "@/lib/api-client";
import { safeHref } from "@/lib/public-fetch";
import { mainNav as defaultMainNav, footerNav as defaultFooterNav } from "@/lib/site";

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

export type NavItem = { label: string; href: string };
export type FooterGroup = { title: string; links: NavItem[] };

export type Navigation = {
  mainNav: NavItem[];
  footerNav: FooterGroup[];
};

export const defaultNavigation: Navigation = {
  mainNav: [...defaultMainNav],
  footerNav: defaultFooterNav.map((g) => ({ title: g.title, links: [...g.links] })),
};

function isItem(v: unknown): v is NavItem {
  return (
    !!v &&
    typeof v === "object" &&
    typeof (v as NavItem).label === "string" &&
    typeof (v as NavItem).href === "string"
  );
}

/** Validates a stored navigation blob, dropping malformed entries. */
export function parseNavigation(raw: unknown): Navigation {
  if (!raw || typeof raw !== "object") return defaultNavigation;
  const b = raw as Record<string, unknown>;
  const cleanItem = (item: NavItem): NavItem => ({
    label: item.label,
    href: safeHref(item.href),
  });

  const mainNav = Array.isArray(b.mainNav) ? b.mainNav.filter(isItem).map(cleanItem) : [];
  const footerNav = Array.isArray(b.footerNav)
    ? (b.footerNav as unknown[])
        .map((g) => {
          if (!g || typeof g !== "object") return null;
          const group = g as Record<string, unknown>;
          if (typeof group.title !== "string") return null;
          const links = Array.isArray(group.links)
            ? group.links.filter(isItem).map(cleanItem)
            : [];
          return { title: group.title, links };
        })
        .filter((g): g is FooterGroup => g !== null)
    : [];

  return {
    mainNav: mainNav.length ? mainNav : defaultNavigation.mainNav,
    footerNav: footerNav.length ? footerNav : defaultNavigation.footerNav,
  };
}

export async function getNavigation(): Promise<Navigation> {
  try {
    const res = await fetch(`${API_URL}/api/public/site-config`, {
      next: { revalidate },
    });
    if (!res.ok) return defaultNavigation;
    const data = (await res.json()) as { navigation?: unknown };
    return parseNavigation(data.navigation);
  } catch {
    return defaultNavigation;
  }
}
