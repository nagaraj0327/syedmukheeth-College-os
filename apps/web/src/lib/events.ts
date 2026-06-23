/**
 * Server-side data layer for the public Events & News page. Mirrors `cms.ts` /
 * `library.ts`: fetches from the API with ISR and falls back to bundled seed so
 * the page never breaks when the API is unreachable.
 */
import { fetchPublicList } from "@/lib/public-fetch";

export type EventEntry = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  coverImage: string | null;
};

export type NewsEntry = {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  coverImage: string | null;
  publishedAt: string;
};

const seedEvents: EventEntry[] = [
  { id: "se1", title: "Veritas TechFest 2026 - National Hackathon", description: "36-hour national hackathon with mentorship and on-the-spot recruitment.", category: "Flagship", location: "Innovation Hub", startsAt: "2026-07-18T09:00:00Z", endsAt: null, coverImage: null },
  { id: "se2", title: "Industry Connect: AI in Production (Nvidia)", description: "Nvidia engineers on deploying large models at scale.", category: "Guest Lecture", location: "Auditorium A", startsAt: "2026-07-25T10:00:00Z", endsAt: null, coverImage: null },
  { id: "se3", title: "Annual Cultural Carnival - Élan", description: "Three days of music, dance, theatre, and food trucks.", category: "Campus Life", location: "Central Lawn", startsAt: "2026-08-09T17:00:00Z", endsAt: null, coverImage: null },
];

const seedNews: NewsEntry[] = [
  { id: "sn1", title: "Veritas climbs to #38 in the NIRF Engineering rankings", excerpt: "A 7-place jump driven by research output and graduate outcomes.", body: "", category: "Recognition", coverImage: null, publishedAt: "2026-06-10T00:00:00Z" },
  { id: "sn2", title: "₹50 Cr Centre for Applied AI inaugurated on campus", excerpt: "The new centre adds GPU clusters and 14 faculty positions.", body: "", category: "Research", coverImage: null, publishedAt: "2026-05-28T00:00:00Z" },
];

export const getEvents = () => fetchPublicList<EventEntry>("/api/public/events", seedEvents);
export const getNews = () => fetchPublicList<NewsEntry>("/api/public/news", seedNews);

/** Split events into upcoming (soonest first) and past (most recent first). */
export function splitEvents(events: EventEntry[]) {
  const now = Date.now();
  const upcoming = events
    .filter((e) => new Date(e.startsAt).getTime() >= now)
    .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt));
  const past = events
    .filter((e) => new Date(e.startsAt).getTime() < now)
    .sort((a, b) => +new Date(b.startsAt) - +new Date(a.startsAt));
  return { upcoming, past };
}
