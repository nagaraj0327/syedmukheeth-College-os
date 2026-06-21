/**
 * Server-side content layer for the public site.
 *
 * Fetches from the CollegeOS API with ISR (`revalidate`) and gracefully falls
 * back to the bundled seed content (`content.ts` / `site.ts`) whenever the API
 * is unreachable or returns nothing — so the marketing site is never broken,
 * and CMS edits go live within the revalidation window.
 */
import { API_URL } from "@/lib/api-client";
import {
  stats as seedStats,
  programs as seedPrograms,
  recruiters as seedRecruiters,
  testimonials as seedTestimonials,
  gallery as seedGallery,
  news as seedNews,
  events as seedEvents,
  type Stat,
  type Program,
  type Recruiter,
  type Testimonial,
  type GalleryImage,
  type NewsItem,
  type EventItem,
} from "@/lib/content";
import { site } from "@/lib/site";

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

export type HeroContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
};

export type ContactContent = {
  email: string;
  phone: string;
  address: string;
};

export type LandingData = {
  hero: HeroContent;
  contact: ContactContent;
  stats: Stat[];
  programs: Program[];
  recruiters: Recruiter[];
  testimonials: Testimonial[];
  gallery: GalleryImage[];
  news: NewsItem[];
  events: EventItem[];
};

// --- Defaults assembled from the bundled seed --------------------------------

const seedHero: HeroContent = {
  eyebrow: site.accreditation,
  title: "Where ambition meets excellence.",
  subtitle: `${site.name} is a future-ready university shaping the engineers, researchers, and leaders of tomorrow — with world-class faculty, industry-grade labs, and outcomes that speak for themselves.`,
  primaryCtaLabel: "Apply for 2026",
  primaryCtaHref: "/admissions",
  secondaryCtaLabel: "Take a campus tour",
  secondaryCtaHref: "/campus-life",
  imageUrl:
    "https://images.unsplash.com/photo-1627556704302-624286467c65?auto=format&fit=crop&w=1100&q=80",
};

const seedContact: ContactContent = { ...site.contact };

export const fallbackLanding: LandingData = {
  hero: seedHero,
  contact: seedContact,
  stats: seedStats,
  programs: seedPrograms,
  recruiters: seedRecruiters,
  testimonials: seedTestimonials,
  gallery: seedGallery,
  news: seedNews,
  events: seedEvents,
};

// --- API record shapes (loosely typed; we map what we use) -------------------

type ApiContent = {
  settings?: Record<string, Record<string, string>>;
  stats?: Array<{ label: string; value: number; prefix?: string; suffix?: string; decimals?: number; group?: string }>;
  courses?: Array<{ title: string; icon?: string; level?: string; durationLabel?: string; description?: string; seats?: number }>;
  recruiters?: Array<{ name: string }>;
  testimonials?: Array<{ quote: string; name: string; role: string; avatarUrl?: string | null }>;
  gallery?: Array<{ src: string; alt: string; span?: string | null }>;
  news?: Array<{ title: string; excerpt: string; category: string; publishedAt: string }>;
  events?: Array<{ title: string; category: string; location: string; startsAt: string }>;
};

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function mapApi(data: ApiContent): LandingData {
  const hero = { ...seedHero, ...(data.settings?.hero ?? {}) } as HeroContent;
  const contact = { ...seedContact, ...(data.settings?.contact ?? {}) } as ContactContent;

  return {
    hero,
    contact,
    stats: data.stats?.length
      ? data.stats.map((s) => ({
          label: s.label,
          value: s.value,
          prefix: s.prefix || undefined,
          suffix: s.suffix || undefined,
          decimals: s.decimals,
        }))
      : seedStats,
    programs: data.courses?.length
      ? data.courses.map((c) => ({
          title: c.title,
          icon: c.icon ?? "Cpu",
          level: c.level ?? "B.Tech",
          duration: c.durationLabel ?? "4 years",
          description: c.description ?? "",
          seats: c.seats ?? 0,
        }))
      : seedPrograms,
    recruiters: data.recruiters?.length
      ? data.recruiters.map((r) => ({ name: r.name }))
      : seedRecruiters,
    testimonials: data.testimonials?.length
      ? data.testimonials.map((t) => ({
          quote: t.quote,
          name: t.name,
          role: t.role,
          avatar: t.avatarUrl ?? "",
        }))
      : seedTestimonials,
    gallery: data.gallery?.length
      ? data.gallery.map((g) => ({
          src: g.src,
          alt: g.alt,
          span: (g.span as GalleryImage["span"]) ?? undefined,
        }))
      : seedGallery,
    news: data.news?.length
      ? data.news.map((n) => ({
          title: n.title,
          excerpt: n.excerpt,
          category: n.category,
          date: new Date(n.publishedAt).toLocaleDateString(undefined, {
            month: "short",
            year: "numeric",
          }),
        }))
      : seedNews,
    events: data.events?.length
      ? data.events.map((e) => {
          const d = new Date(e.startsAt);
          return {
            title: e.title,
            category: e.category,
            location: e.location,
            date: e.startsAt,
            day: String(d.getDate()).padStart(2, "0"),
            month: MONTHS[d.getMonth()],
          };
        })
      : seedEvents,
  };
}

export async function getLandingData(): Promise<LandingData> {
  try {
    const res = await fetch(`${API_URL}/api/public/content`, {
      next: { revalidate },
    });
    if (!res.ok) return fallbackLanding;
    const data = (await res.json()) as ApiContent;
    return mapApi(data);
  } catch {
    return fallbackLanding;
  }
}
