/**
 * Seeds the database with the Phase 1 demo content (Veritas Institute of
 * Technology) plus a default admin account, so the CMS and landing have data
 * to work with out of the box. Idempotent: safe to re-run.
 *
 *   DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run seed -w @collegeos/db
 */
import { PrismaClient, StatGroup } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

async function main() {
  // --- Admin user -----------------------------------------------------------
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@veritas.edu";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Veritas Administrator",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log(`✓ Admin user ready: ${adminEmail}`);

  // --- Settings -------------------------------------------------------------
  const settings: { key: string; value: object }[] = [
    {
      key: "hero",
      value: {
        eyebrow: "NAAC A++ • NBA Accredited • NIRF Top 50",
        title: "Where ambition meets excellence.",
        subtitle:
          "Veritas Institute of Technology is a future-ready university shaping the engineers, researchers, and leaders of tomorrow — with world-class faculty, industry-grade labs, and outcomes that speak for themselves.",
        primaryCtaLabel: "Apply for 2026",
        primaryCtaHref: "/admissions",
        secondaryCtaLabel: "Take a campus tour",
        secondaryCtaHref: "/campus-life",
        imageUrl:
          "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1100&q=80",
      },
    },
    {
      key: "contact",
      value: {
        email: "admissions@veritas.edu",
        phone: "+91 90000 12345",
        address: "Veritas Campus, Knowledge City, Hyderabad 500032, India",
      },
    },
  ];
  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }
  console.log(`✓ Settings seeded (${settings.length})`);

  // --- Stats ----------------------------------------------------------------
  const stats = [
    { label: "Placement rate", value: 94.3, suffix: "%", decimals: 1, group: StatGroup.HOME, order: 0 },
    { label: "Highest package", value: 46.2, prefix: "₹", suffix: " LPA", decimals: 1, group: StatGroup.HOME, order: 1 },
    { label: "Recruiting partners", value: 380, suffix: "+", group: StatGroup.HOME, order: 2 },
    { label: "Alumni worldwide", value: 27, suffix: "k+", group: StatGroup.HOME, order: 3 },
  ];
  await prisma.stat.deleteMany({});
  await prisma.stat.createMany({ data: stats });
  console.log(`✓ Stats seeded (${stats.length})`);

  // --- Departments ----------------------------------------------------------
  const departments = [
    { name: "Computer Science & Engineering", icon: "Cpu", hodName: "Dr. Meera Krishnan", order: 0 },
    { name: "Electronics & Communication", icon: "CircuitBoard", hodName: "Prof. Arjun Desai", order: 1 },
    { name: "Mechanical Engineering", icon: "Cog", hodName: "Dr. Rakesh Verma", order: 2 },
    { name: "Data Science & AI", icon: "BrainCircuit", hodName: "Dr. Sara Thomas", order: 3 },
    { name: "School of Management", icon: "Briefcase", hodName: "Prof. Nikhil Shah", order: 4 },
    { name: "Biotechnology", icon: "FlaskConical", hodName: "Dr. Leena Pillai", order: 5 },
  ];
  const deptByName = new Map<string, string>();
  for (const d of departments) {
    const rec = await prisma.department.upsert({
      where: { slug: slugify(d.name) },
      update: { ...d },
      create: { ...d, slug: slugify(d.name) },
    });
    deptByName.set(d.name, rec.id);
  }
  console.log(`✓ Departments seeded (${departments.length})`);

  // --- Courses --------------------------------------------------------------
  const courses = [
    { title: "Computer Science & Engineering", icon: "Cpu", level: "B.Tech", durationLabel: "4 years", seats: 240, dept: "Computer Science & Engineering", description: "AI, systems, and software engineering with industry-grade labs and a research-first curriculum." },
    { title: "Electronics & Communication", icon: "CircuitBoard", level: "B.Tech", durationLabel: "4 years", seats: 180, dept: "Electronics & Communication", description: "VLSI, embedded systems, and 5G communication taught alongside leading semiconductor partners." },
    { title: "Mechanical Engineering", icon: "Cog", level: "B.Tech", durationLabel: "4 years", seats: 120, dept: "Mechanical Engineering", description: "Robotics, EV powertrains, and advanced manufacturing with a fully equipped design studio." },
    { title: "Data Science & AI", icon: "BrainCircuit", level: "B.Tech", durationLabel: "4 years", seats: 120, dept: "Data Science & AI", description: "Machine learning, MLOps, and applied analytics built around real industry datasets." },
    { title: "Business Administration", icon: "Briefcase", level: "MBA", durationLabel: "2 years", seats: 180, dept: "School of Management", description: "Strategy, finance, and product leadership delivered through live consulting capstones." },
    { title: "Biotechnology", icon: "FlaskConical", level: "B.Tech", durationLabel: "4 years", seats: 90, dept: "Biotechnology", description: "Genomics, bioinformatics, and pharma research in BSL-2 certified laboratories." },
  ];
  for (const [i, c] of courses.entries()) {
    const { dept, ...rest } = c;
    const slug = slugify(`${c.title}-${c.level}`);
    await prisma.course.upsert({
      where: { slug },
      update: { ...rest, order: i, departmentId: deptByName.get(dept) ?? null },
      create: { ...rest, slug, order: i, departmentId: deptByName.get(dept) ?? null },
    });
  }
  console.log(`✓ Courses seeded (${courses.length})`);

  // --- Recruiters -----------------------------------------------------------
  const recruiters = ["Google", "Microsoft", "Amazon", "Goldman Sachs", "Deloitte", "Adobe", "Infosys", "Accenture", "Nvidia", "Salesforce", "JPMorgan", "Qualcomm"];
  await prisma.recruiter.deleteMany({});
  await prisma.recruiter.createMany({
    data: recruiters.map((name, order) => ({ name, order })),
  });
  console.log(`✓ Recruiters seeded (${recruiters.length})`);

  // --- Testimonials ---------------------------------------------------------
  const testimonials = [
    { quote: "Veritas didn't just teach me to code — it taught me to think in systems. I walked into my first day at Google already knowing how to ship.", name: "Ananya Rao", role: "Software Engineer, Google • CSE '24", avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80" },
    { quote: "The research culture is real. As an undergrad I co-authored two papers and presented at an international conference. That changed my trajectory.", name: "Rohan Mehta", role: "PhD Candidate, MIT • ECE '23", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80" },
    { quote: "The placement cell treats your career like their KPI. Mock interviews, referrals, negotiation coaching — they were in my corner the whole way.", name: "Priya Nair", role: "Product Manager, Microsoft • MBA '24", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" },
  ];
  await prisma.testimonial.deleteMany({});
  await prisma.testimonial.createMany({
    data: testimonials.map((t, order) => ({ ...t, order })),
  });
  console.log(`✓ Testimonials seeded (${testimonials.length})`);

  // --- Gallery --------------------------------------------------------------
  const gallery = [
    { src: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80", alt: "Students collaborating in the central library atrium", span: "tall" },
    { src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1200&q=80", alt: "Engineering students working in a robotics lab", span: "wide" },
    { src: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80", alt: "Graduates celebrating at convocation", span: null },
    { src: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80", alt: "The Veritas main academic building at dusk", span: null },
    { src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80", alt: "A student team presenting a capstone project", span: "wide" },
  ];
  await prisma.galleryImage.deleteMany({});
  await prisma.galleryImage.createMany({
    data: gallery.map((g, order) => ({ ...g, order })),
  });
  console.log(`✓ Gallery seeded (${gallery.length})`);

  // --- News -----------------------------------------------------------------
  const news = [
    { title: "Veritas climbs to #38 in the NIRF Engineering rankings", excerpt: "A 7-place jump driven by research output and graduate outcomes places the institute firmly in India's top tier.", category: "Recognition" },
    { title: "₹50 Cr Centre for Applied AI inaugurated on campus", excerpt: "The new centre adds GPU clusters and 14 faculty positions dedicated to applied machine-learning research.", category: "Research" },
    { title: "Record-breaking placement season closes at 94.3%", excerpt: "380+ recruiters, 21 international offers, and the highest median package in the institute's history.", category: "Placements" },
  ];
  for (const n of news) {
    const slug = slugify(n.title);
    await prisma.news.upsert({
      where: { slug },
      update: { ...n },
      create: { ...n, slug },
    });
  }
  console.log(`✓ News seeded (${news.length})`);

  // --- Events ---------------------------------------------------------------
  const events = [
    { title: "Veritas TechFest 2026 — National Hackathon", category: "Flagship", location: "Innovation Hub", startsAt: new Date("2026-07-18T09:00:00Z") },
    { title: "Industry Connect: AI in Production (Nvidia)", category: "Guest Lecture", location: "Auditorium A", startsAt: new Date("2026-07-25T10:00:00Z") },
    { title: "Annual Cultural Carnival — Élan", category: "Campus Life", location: "Central Lawn", startsAt: new Date("2026-08-09T17:00:00Z") },
  ];
  for (const e of events) {
    const slug = slugify(e.title);
    await prisma.event.upsert({
      where: { slug },
      update: { ...e },
      create: { ...e, slug },
    });
  }
  console.log(`✓ Events seeded (${events.length})`);

  console.log("\n✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
