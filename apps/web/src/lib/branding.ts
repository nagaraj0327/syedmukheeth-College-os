/**
 * Site-wide branding/identity layer.
 *
 * Lets a college rebrand the whole site (name, logo, colors, contact) from the
 * admin panel without a code change. The root layout reads `getSiteConfig()`
 * server-side (ISR) and falls back to the bundled `site.ts` defaults whenever
 * the API is unreachable — so the site is never broken and edits go live within
 * the revalidation window. Stored as the `branding` Setting (JSON), surfaced via
 * `GET /api/public/site-config`.
 */
import { API_URL } from "@/lib/api-client";
import { safeHref } from "@/lib/public-fetch";
import { site } from "@/lib/site";

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export type SiteConfig = {
  collegeName: string;
  shortName: string;
  /** Small caption under the short name in the logo lockup. */
  logoCaption: string;
  tagline: string;
  description: string;
  /** Optional logo image; when empty the lettermark badge is used. */
  logoUrl: string;
  faviconUrl: string;
  /** Brand colors as hex (e.g. "#3b2fb0"); empty = use the CSS defaults. */
  primaryColor: string;
  accentColor: string;
  established: string;
  accreditation: string;
  url: string;
  contact: { email: string; phone: string; address: string };
  social: { twitter: string; linkedin: string; instagram: string; youtube: string };
};

/** Defaults assembled from the bundled seed config. */
export const defaultSiteConfig: SiteConfig = {
  collegeName: site.name,
  shortName: site.shortName,
  logoCaption: "Institute of Tech",
  tagline: site.tagline,
  description: site.description,
  logoUrl: "",
  faviconUrl: "",
  primaryColor: "",
  accentColor: "",
  established: String(site.established),
  accreditation: site.accreditation,
  url: site.url,
  contact: { ...site.contact },
  social: { ...site.social },
};

/** Shallow-merge a stored branding blob over the defaults (ignores empty values). */
export function mergeBranding(raw: unknown): SiteConfig {
  if (!raw || typeof raw !== "object") return defaultSiteConfig;
  const b = raw as Record<string, unknown>;
  const pick = (key: string, fallback: string): string => {
    const v = b[key];
    return typeof v === "string" && v.trim() !== "" ? v : fallback;
  };
  const obj = (key: string): Record<string, unknown> =>
    b[key] && typeof b[key] === "object" ? (b[key] as Record<string, unknown>) : {};

  const contact = obj("contact");
  const social = obj("social");
  const str = (v: unknown, fallback: string) =>
    typeof v === "string" && v.trim() !== "" ? v : fallback;

  return {
    collegeName: pick("collegeName", defaultSiteConfig.collegeName),
    shortName: pick("shortName", defaultSiteConfig.shortName),
    logoCaption: pick("logoCaption", defaultSiteConfig.logoCaption),
    tagline: pick("tagline", defaultSiteConfig.tagline),
    description: pick("description", defaultSiteConfig.description),
    // Images and colors may be intentionally empty, so only override when set.
    logoUrl: pick("logoUrl", defaultSiteConfig.logoUrl),
    faviconUrl: pick("faviconUrl", defaultSiteConfig.faviconUrl),
    primaryColor: pick("primaryColor", defaultSiteConfig.primaryColor),
    accentColor: pick("accentColor", defaultSiteConfig.accentColor),
    established: pick("established", defaultSiteConfig.established),
    accreditation: pick("accreditation", defaultSiteConfig.accreditation),
    url: pick("url", defaultSiteConfig.url),
    contact: {
      email: str(contact.email, defaultSiteConfig.contact.email),
      phone: str(contact.phone, defaultSiteConfig.contact.phone),
      address: str(contact.address, defaultSiteConfig.contact.address),
    },
    social: {
      twitter: safeHref(str(social.twitter, defaultSiteConfig.social.twitter), defaultSiteConfig.social.twitter),
      linkedin: safeHref(str(social.linkedin, defaultSiteConfig.social.linkedin), defaultSiteConfig.social.linkedin),
      instagram: safeHref(str(social.instagram, defaultSiteConfig.social.instagram), defaultSiteConfig.social.instagram),
      youtube: safeHref(str(social.youtube, defaultSiteConfig.social.youtube), defaultSiteConfig.social.youtube),
    },
  };
}

/** Server-side fetch of the live branding, with graceful fallback to defaults. */
export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const res = await fetch(`${API_URL}/api/public/site-config`, {
      next: { revalidate },
    });
    if (!res.ok) return defaultSiteConfig;
    const data = (await res.json()) as { branding?: unknown };
    return mergeBranding(data.branding);
  } catch {
    return defaultSiteConfig;
  }
}

/**
 * Builds the CSS that overrides the brand color tokens (applied site-wide in
 * both light and dark, so the brand color is consistent). Empty colors fall
 * through to the defaults in globals.css. Returns "" when nothing is set.
 */
export function brandColorStyle(config: SiteConfig): string {
  const rules: string[] = [];
  if (HEX_COLOR.test(config.primaryColor)) {
    rules.push(`--primary:${config.primaryColor}`);
    rules.push(`--ring:${config.primaryColor}`);
  }
  if (HEX_COLOR.test(config.accentColor)) {
    rules.push(`--gold:${config.accentColor}`);
  }
  if (rules.length === 0) return "";
  const body = rules.join(";");
  return `:root{${body}}.dark{${body}}`;
}
