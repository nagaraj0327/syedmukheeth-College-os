/**
 * Landing-page content. Kept as plain, serializable data so Phase 2 (CMS)
 * can replace these arrays with API/DB responses without touching the UI.
 *
 * Icons are referenced by name and resolved in components via an icon map,
 * keeping this module free of React imports.
 */

export type Stat = {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  label: string;
};

/** Headline credibility figures shown under the hero and in the stats band. */
export const stats: Stat[] = [
  { value: 94.3, suffix: "%", decimals: 1, label: "Placement rate" },
  { value: 46.2, prefix: "₹", suffix: " LPA", decimals: 1, label: "Highest package" },
  { value: 380, suffix: "+", label: "Recruiting partners" },
  { value: 27, suffix: "k+", label: "Alumni worldwide" },
];

export type Program = {
  title: string;
  icon: string;
  level: string;
  duration: string;
  description: string;
  seats: number;
};

export const programs: Program[] = [
  {
    title: "Computer Science & Engineering",
    icon: "Cpu",
    level: "B.Tech",
    duration: "4 years",
    description:
      "AI, systems, and software engineering with industry-grade labs and a research-first curriculum.",
    seats: 240,
  },
  {
    title: "Electronics & Communication",
    icon: "CircuitBoard",
    level: "B.Tech",
    duration: "4 years",
    description:
      "VLSI, embedded systems, and 5G communication taught alongside leading semiconductor partners.",
    seats: 180,
  },
  {
    title: "Mechanical Engineering",
    icon: "Cog",
    level: "B.Tech",
    duration: "4 years",
    description:
      "Robotics, EV powertrains, and advanced manufacturing with a fully equipped design studio.",
    seats: 120,
  },
  {
    title: "Data Science & AI",
    icon: "BrainCircuit",
    level: "B.Tech",
    duration: "4 years",
    description:
      "Machine learning, MLOps, and applied analytics built around real industry datasets.",
    seats: 120,
  },
  {
    title: "Business Administration",
    icon: "Briefcase",
    level: "MBA",
    duration: "2 years",
    description:
      "Strategy, finance, and product leadership delivered through live consulting capstones.",
    seats: 180,
  },
  {
    title: "Biotechnology",
    icon: "FlaskConical",
    level: "B.Tech",
    duration: "4 years",
    description:
      "Genomics, bioinformatics, and pharma research in BSL-2 certified laboratories.",
    seats: 90,
  },
];

export type Highlight = {
  icon: string;
  title: string;
  description: string;
};

/** Bento "why Veritas" block. */
export const highlights: Highlight[] = [
  {
    icon: "Award",
    title: "Ranked & accredited",
    description:
      "NAAC A++, NBA accreditation, and a place in India's NIRF Top 50 — credentials that travel.",
  },
  {
    icon: "FlaskConical",
    title: "Research that ships",
    description:
      "12 centres of excellence, 1,400+ publications, and patents co-filed with industry.",
  },
  {
    icon: "Globe2",
    title: "Global exchange",
    description:
      "Semester abroad and dual-degree pathways with 40+ partner universities worldwide.",
  },
  {
    icon: "Users",
    title: "Faculty who mentor",
    description:
      "85% PhD-qualified faculty with a 1:12 mentor-to-student ratio.",
  },
];

export type Recruiter = { name: string };

export const recruiters: Recruiter[] = [
  { name: "Google" },
  { name: "Microsoft" },
  { name: "Amazon" },
  { name: "Goldman Sachs" },
  { name: "Deloitte" },
  { name: "Adobe" },
  { name: "Infosys" },
  { name: "Accenture" },
  { name: "Nvidia" },
  { name: "Salesforce" },
  { name: "JPMorgan" },
  { name: "Qualcomm" },
];

export type PlacementStat = { value: string; label: string; sub: string };

export const placementStats: PlacementStat[] = [
  { value: "₹46.2 LPA", label: "Highest package", sub: "Class of 2025" },
  { value: "₹12.4 LPA", label: "Average package", sub: "Across all branches" },
  { value: "94.3%", label: "Students placed", sub: "Eligible & opted-in" },
  { value: "380+", label: "Companies on campus", sub: "Annual recruitment" },
];

export type GalleryImage = { src: string; alt: string; span?: "tall" | "wide" };

export const gallery: GalleryImage[] = [
  {
    src: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
    alt: "Students collaborating in the central library atrium",
    span: "tall",
  },
  {
    src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80",
    alt: "Engineering students working in a robotics lab",
    span: "wide",
  },
  {
    src: "https://images.unsplash.com/photo-1627556704302-624286467c65?auto=format&fit=crop&w=1200&q=80",
    alt: "Graduates celebrating at convocation",
  },
  {
    src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80",
    alt: "The Veritas main academic building at dusk",
  },
  {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    alt: "A student team presenting a capstone project",
    span: "wide",
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  avatar: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Veritas didn't just teach me to code — it taught me to think in systems. I walked into my first day at Google already knowing how to ship.",
    name: "Ananya Rao",
    role: "Software Engineer, Google • CSE '24",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "The research culture is real. As an undergrad I co-authored two papers and presented at an international conference. That changed my trajectory.",
    name: "Rohan Mehta",
    role: "PhD Candidate, MIT • ECE '23",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
  {
    quote:
      "The placement cell treats your career like their KPI. Mock interviews, referrals, negotiation coaching — they were in my corner the whole way.",
    name: "Priya Nair",
    role: "Product Manager, Microsoft • MBA '24",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
  },
];

export type EventItem = {
  title: string;
  date: string;
  day: string;
  month: string;
  category: string;
  location: string;
};

export const events: EventItem[] = [
  {
    title: "Veritas TechFest 2026 — National Hackathon",
    date: "2026-07-18",
    day: "18",
    month: "JUL",
    category: "Flagship",
    location: "Innovation Hub",
  },
  {
    title: "Industry Connect: AI in Production (Nvidia)",
    date: "2026-07-25",
    day: "25",
    month: "JUL",
    category: "Guest Lecture",
    location: "Auditorium A",
  },
  {
    title: "Annual Cultural Carnival — Élan",
    date: "2026-08-09",
    day: "09",
    month: "AUG",
    category: "Campus Life",
    location: "Central Lawn",
  },
];

export type NewsItem = {
  title: string;
  excerpt: string;
  date: string;
  category: string;
};

export const news: NewsItem[] = [
  {
    title: "Veritas climbs to #38 in the NIRF Engineering rankings",
    excerpt:
      "A 7-place jump driven by research output and graduate outcomes places the institute firmly in India's top tier.",
    date: "Jun 2026",
    category: "Recognition",
  },
  {
    title: "₹50 Cr Centre for Applied AI inaugurated on campus",
    excerpt:
      "The new centre adds GPU clusters and 14 faculty positions dedicated to applied machine-learning research.",
    date: "May 2026",
    category: "Research",
  },
  {
    title: "Record-breaking placement season closes at 94.3%",
    excerpt:
      "380+ recruiters, 21 international offers, and the highest median package in the institute's history.",
    date: "Apr 2026",
    category: "Placements",
  },
];
