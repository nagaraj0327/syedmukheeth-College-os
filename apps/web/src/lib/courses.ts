/**
 * Server-side data layer for public course pages. Mirrors `cms.ts` /
 * `library.ts`: ISR fetch with a bundled seed fallback so pages never break.
 */
import { API_URL } from "@/lib/api-client";
import { programs as seedPrograms } from "@/lib/content";

export type CourseDept = { name: string; slug: string; hodName: string | null } | null;

export type Course = {
  id: string;
  slug: string;
  title: string;
  level: string;
  durationLabel: string;
  description: string;
  seats: number;
  icon: string;
  department: CourseDept;
};

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

/** Matches the slug strategy used by the API/seed (`title-level`). */
export function courseSlug(title: string, level: string): string {
  return `${title}-${level}`
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Bundled fallback derived from the landing seed programs. */
const seedCourses: Course[] = seedPrograms.map((p, i) => ({
  id: `seed-${i}`,
  slug: courseSlug(p.title, p.level),
  title: p.title,
  level: p.level,
  durationLabel: p.duration,
  description: p.description,
  seats: p.seats,
  icon: p.icon,
  department: null,
}));

export async function getCourses(): Promise<Course[]> {
  try {
    const res = await fetch(`${API_URL}/api/public/courses`, {
      next: { revalidate },
    });
    if (!res.ok) return seedCourses;
    const json = (await res.json()) as { data?: Course[] };
    return json.data?.length ? json.data : seedCourses;
  } catch {
    return seedCourses;
  }
}

export async function getCourse(slug: string): Promise<Course | null> {
  try {
    const res = await fetch(`${API_URL}/api/public/courses/${slug}`, {
      next: { revalidate },
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: Course };
      if (json.data) return json.data;
    }
  } catch {
    // fall through to seed
  }
  return seedCourses.find((c) => c.slug === slug) ?? null;
}
