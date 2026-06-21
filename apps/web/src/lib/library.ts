/**
 * Server-side data layer for the public digital library. Mirrors `cms.ts`:
 * fetches from the API with ISR and falls back to a bundled seed so the page
 * never breaks when the API is unreachable.
 */
import { API_URL } from "@/lib/api-client";

export type LibraryType = "BOOK" | "EBOOK" | "JOURNAL" | "PAPER" | "NOTES";

export type LibraryItem = {
  id: string;
  title: string;
  author: string;
  type: LibraryType;
  subject: string;
  year: number | null;
  url: string | null;
  available: boolean;
};

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

const seedLibrary: LibraryItem[] = [
  { id: "s1", title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest, Stein", type: "BOOK", subject: "Computer Science", year: 2022, url: null, available: true },
  { id: "s2", title: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne", type: "BOOK", subject: "Computer Science", year: 2018, url: null, available: true },
  { id: "s3", title: "Deep Learning", author: "Goodfellow, Bengio, Courville", type: "EBOOK", subject: "Data Science & AI", year: 2016, url: null, available: true },
  { id: "s4", title: "Data Structures - End-Sem 2025", author: "Examination Cell", type: "PAPER", subject: "Computer Science", year: 2025, url: null, available: true },
  { id: "s5", title: "Signals & Systems - Lecture Notes", author: "Dr. Arjun Desai", type: "NOTES", subject: "Electronics & Communication", year: 2024, url: null, available: true },
];

export async function getLibrary(): Promise<LibraryItem[]> {
  try {
    const res = await fetch(`${API_URL}/api/public/library`, {
      next: { revalidate },
    });
    if (!res.ok) return seedLibrary;
    const json = (await res.json()) as { data?: LibraryItem[] };
    return json.data?.length ? json.data : seedLibrary;
  } catch {
    return seedLibrary;
  }
}
