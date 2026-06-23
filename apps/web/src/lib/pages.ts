/**
 * Editable copy for public marketing pages.
 *
 * Each page's overrides are stored as the `page:<key>` Setting (JSON) and read
 * server-side here. Any field left unset falls back to the page's built-in copy,
 * so pages always render even before an admin customizes them.
 */
import { API_URL } from "@/lib/api-client";

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

export type AboutContent = {
  heroTitle: string;
  heroDescription: string;
  storyHeading: string;
  storyPara1: string;
  storyPara2: string;
};

/** Fetches stored overrides for a page; returns {} on miss/unset/error. */
export async function getPageContent<T extends object>(
  key: string
): Promise<Partial<T>> {
  try {
    const res = await fetch(`${API_URL}/api/public/page/${key}`, {
      next: { revalidate },
    });
    if (!res.ok) return {};
    const data = (await res.json()) as { data: unknown };
    return data.data && typeof data.data === "object"
      ? (data.data as Partial<T>)
      : {};
  } catch {
    return {};
  }
}

export const getAboutContent = () => getPageContent<AboutContent>("about");

/** Field keys editable from the admin Pages screen, with helper labels. */
export const ABOUT_FIELDS: { name: keyof AboutContent; label: string; multiline?: boolean }[] = [
  { name: "heroTitle", label: "Hero title" },
  { name: "heroDescription", label: "Hero description", multiline: true },
  { name: "storyHeading", label: "Story heading" },
  { name: "storyPara1", label: "Story paragraph 1", multiline: true },
  { name: "storyPara2", label: "Story paragraph 2", multiline: true },
];
