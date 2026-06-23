/**
 * Server-side data layer for the public alumni directory. Mirrors `cms.ts` /
 * `library.ts` / `events.ts`: ISR fetch with a bundled seed fallback.
 */
import { fetchPublicList } from "@/lib/public-fetch";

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

const seedAlumni: Alumnus[] = [
  { id: "sa1", name: "Ananya Rao", batchYear: 2024, program: "B.Tech CSE", company: "Google", role: "Software Engineer", location: "Bengaluru", photoUrl: null, linkedinUrl: null, quote: "Veritas taught me to think in systems.", featured: true },
  { id: "sa2", name: "Rohan Mehta", batchYear: 2023, program: "B.Tech ECE", company: "MIT", role: "PhD Candidate", location: "Cambridge, USA", photoUrl: null, linkedinUrl: null, quote: "I co-authored two papers as an undergrad.", featured: true },
  { id: "sa3", name: "Priya Nair", batchYear: 2024, program: "MBA", company: "Microsoft", role: "Product Manager", location: "Hyderabad", photoUrl: null, linkedinUrl: null, quote: "The placement cell treated my career like their KPI.", featured: true },
];

export async function getAlumni(): Promise<Alumnus[]> {
  return fetchPublicList("/api/public/alumni", seedAlumni);
}
