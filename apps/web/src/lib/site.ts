/**
 * Central site configuration.
 * In Phase 2 (CMS) these values become DB-backed; the landing reads from
 * one place today so that swap is a drop-in.
 */
export const site = {
  name: "Veritas Institute of Technology",
  shortName: "Veritas",
  tagline: "Where ambition meets excellence.",
  description:
    "Veritas Institute of Technology is a future-ready university shaping the engineers, researchers, and leaders of tomorrow - with world-class faculty, industry-grade labs, and outcomes that speak for themselves.",
  url: "https://veritas.edu",
  established: 1998,
  accreditation: "NAAC A++ • NBA Accredited • NIRF Top 50",
  contact: {
    email: "admissions@veritas.edu",
    phone: "+91 90000 12345",
    address: "Veritas Campus, Knowledge City, Hyderabad 500032, India",
  },
  social: {
    twitter: "https://twitter.com",
    linkedin: "https://linkedin.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
};

export const mainNav: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Academics", href: "/academics" },
  { label: "Admissions", href: "/admissions" },
  { label: "Departments", href: "/departments" },
  { label: "Placements", href: "/placements" },
  { label: "Campus Life", href: "/campus-life" },
  { label: "Events", href: "/events" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; links: NavItem[] }[] = [
  {
    title: "Academics",
    links: [
      { label: "Departments", href: "/departments" },
      { label: "Programs", href: "/academics" },
      { label: "Research", href: "/academics#research" },
      { label: "Digital Library", href: "/library" },
    ],
  },
  {
    title: "Admissions",
    links: [
      { label: "Apply Online", href: "/admissions" },
      { label: "Eligibility", href: "/admissions#eligibility" },
      { label: "Scholarships", href: "/admissions#scholarships" },
      { label: "Fee Structure", href: "/admissions#fees" },
    ],
  },
  {
    title: "Campus",
    links: [
      { label: "Campus Life", href: "/campus-life" },
      { label: "Placements", href: "/placements" },
      { label: "Events", href: "/events" },
      { label: "Alumni", href: "/alumni" },
    ],
  },
  {
    title: "Institute",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Leadership", href: "/about#leadership" },
      { label: "News", href: "/events#news" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
