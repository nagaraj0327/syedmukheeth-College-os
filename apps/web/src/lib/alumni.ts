/**
 * Server-side data layer for the public alumni directory. Mirrors `cms.ts` /
 * `library.ts` / `events.ts`: ISR fetch with a bundled seed fallback.
 */
import { API_URL } from "@/lib/api-client";

export type Alumnus = {
  id: string;
  name: string;
  batchYear: number;
  program: string;
  company: string;
  role: string;
  location: string;
  photoUrl: string | null;
  linkedinUrl: string | null;
  quote: string;
  featured: boolean;
};

const revalidate = Number(process.env.CONTENT_REVALIDATE_SECONDS ?? 60);

const seedAlumni: Alumnus[] = [
  { id: "sa1", name: "Ananya Rao", batchYear: 2024, program: "B.Tech CSE", company: "Google", role: "Software Engineer", location: "Bengaluru", photoUrl: null, linkedinUrl: null, quote: "Veritas taught me to think in systems.", featured: true },
  { id: "sa2", name: "Rohan Mehta", batchYear: 2023, program: "B.Tech ECE", company: "MIT", role: "PhD Candidate", location: "Cambridge, USA", photoUrl: null, linkedinUrl: null, quote: "I co-authored two papers as an undergrad.", featured: true },
  { id: "sa3", name: "Priya Nair", batchYear: 2024, program: "MBA", company: "Microsoft", role: "Product Manager", location: "Hyderabad", photoUrl: null, linkedinUrl: null, quote: "The placement cell treated my career like their KPI.", featured: true },
];

export async function getAlumni(): Promise<Alumnus[]> {
  try {
    const res = await fetch(`${API_URL}/api/public/alumni`, {
      next: { revalidate },
    });
    if (!res.ok) return seedAlumni;
    const json = (await res.json()) as { data?: Alumnus[] };
    return json.data?.length ? json.data : seedAlumni;
  } catch {
    return seedAlumni;
  }
}
