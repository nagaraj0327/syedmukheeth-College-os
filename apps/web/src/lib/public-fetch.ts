import { API_URL } from "@/lib/api-client";

export const contentRevalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

export function isSafeHref(href: string): boolean {
  if (!href) return false;
  if (href.startsWith("/")) return !href.startsWith("//");
  try {
    return ["http:", "https:", "mailto:", "tel:"].includes(new URL(href).protocol);
  } catch {
    return false;
  }
}

export function safeHref(href: string, fallback = "#"): string {
  return isSafeHref(href) ? href : fallback;
}

export async function fetchPublicList<T>(path: string, fallback: T[]): Promise<T[]> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: contentRevalidate },
    });
    if (!res.ok) return fallback;
    const json = (await res.json()) as { data?: T[] };
    return json.data?.length ? json.data : fallback;
  } catch {
    return fallback;
  }
}

export async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: contentRevalidate },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
