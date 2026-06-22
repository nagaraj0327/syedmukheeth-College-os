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

  // --- Demo portal users (one per non-admin role) ---------------------------
  // Shared demo password so the student/faculty portals are testable out of
  // the box. Override or remove for a real deployment.
  const demoHash = await bcrypt.hash("Portal123!", 10);
  const demoUsers = [
    { email: "student@veritas.edu", name: "Aarav Sharma", role: "STUDENT" as const },
    { email: "faculty@veritas.edu", name: "Dr. Meera Krishnan", role: "FACULTY" as const },
    { email: "hod@veritas.edu", name: "Prof. Arjun Desai", role: "HOD" as const },
    { email: "placement@veritas.edu", name: "Ms. Kavya Reddy", role: "PLACEMENT_OFFICER" as const },
  ];
  let studentId = "";
  for (const u of demoUsers) {
    const rec = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        passwordHash: demoHash,
        isActive: true,
      },
      create: { ...u, passwordHash: demoHash },
    });
    if (u.role === "STUDENT") studentId = rec.id;
  }
  console.log(`✓ Demo portal users ready (${demoUsers.length})`);

  // --- Settings -------------------------------------------------------------
  const settings: { key: string; value: object }[] = [
    {
      key: "hero",
      value: {
        eyebrow: "NAAC A++ • NBA Accredited • NIRF Top 50",
        title: "Where ambition meets excellence.",
        subtitle:
          "Veritas Institute of Technology is a future-ready university shaping the engineers, researchers, and leaders of tomorrow - with world-class faculty, industry-grade labs, and outcomes that speak for themselves.",
        primaryCtaLabel: "Apply for 2026",
        primaryCtaHref: "/admissions",
        secondaryCtaLabel: "Take a campus tour",
        secondaryCtaHref: "/campus-life",
        imageUrl:
          "https://images.unsplash.com/photo-1627556704302-624286467c65?auto=format&fit=crop&w=1100&q=80",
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
    { quote: "Veritas didn't just teach me to code - it taught me to think in systems. I walked into my first day at Google already knowing how to ship.", name: "Ananya Rao", role: "Software Engineer, Google • CSE '24", avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80" },
    { quote: "The research culture is real. As an undergrad I co-authored two papers and presented at an international conference. That changed my trajectory.", name: "Rohan Mehta", role: "PhD Candidate, MIT • ECE '23", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80" },
    { quote: "The placement cell treats your career like their KPI. Mock interviews, referrals, negotiation coaching - they were in my corner the whole way.", name: "Priya Nair", role: "Product Manager, Microsoft • MBA '24", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80" },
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
    { src: "https://images.unsplash.com/photo-1627556704302-624286467c65?auto=format&fit=crop&w=1200&q=80", alt: "Graduates celebrating at convocation", span: null },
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
    // Upcoming
    { title: "Veritas TechFest 2026 - National Hackathon", category: "Flagship", location: "Innovation Hub", description: "36-hour national hackathon with ₹10L in prizes, mentorship from industry leaders, and on-the-spot recruitment.", startsAt: new Date("2026-07-18T09:00:00Z") },
    { title: "Industry Connect: AI in Production (Nvidia)", category: "Guest Lecture", location: "Auditorium A", description: "Nvidia engineers on deploying large models at scale - from training infrastructure to inference optimization.", startsAt: new Date("2026-07-25T10:00:00Z") },
    { title: "Annual Cultural Carnival - Élan", category: "Campus Life", location: "Central Lawn", description: "Three days of music, dance, theatre, and food trucks - the biggest celebration on the Veritas calendar.", startsAt: new Date("2026-08-09T17:00:00Z") },
    // Past
    { title: "Convocation 2026 - Class of 2025", category: "Ceremony", location: "Main Auditorium", description: "Celebrating 2,400 graduates with chief guest Dr. Nandan Rao, alumnus and CTO of a leading deep-tech firm.", startsAt: new Date("2026-05-30T10:00:00Z") },
    { title: "Spring Research Symposium", category: "Research", location: "Research Block C", description: "Undergraduate and PhD researchers presented 80+ papers across AI, biotech, and sustainable energy.", startsAt: new Date("2026-06-07T09:30:00Z") },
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

  // --- Notices (portal announcements, audience-targeted) --------------------
  const notices = [
    { title: "Mid-semester examinations begin July 28", body: "The mid-semester examination schedule has been published on the portal. Hall tickets will be available from July 21. All students must clear pending dues to be eligible.", category: "Exam", audience: "STUDENT" as const, pinned: true },
    { title: "Campus closed for maintenance on July 12", body: "The campus will remain closed for scheduled electrical maintenance. All classes and labs stand rescheduled. Hostel residents will receive separate instructions.", category: "General", audience: "ALL" as const, pinned: true },
    { title: "Faculty development program on Generative AI", body: "A three-day FDP on Generative AI in education will be conducted in the seminar hall. Faculty are requested to register through the HOD's office by July 10.", category: "Academic", audience: "FACULTY" as const, pinned: false },
    { title: "TCS & Infosys placement drive - register now", body: "Eligible final-year students can register for the upcoming TCS and Infosys drives via the Placements module. Minimum 70% aggregate with no active backlogs.", category: "Placement", audience: "STUDENT" as const, pinned: false },
    { title: "Library hours extended during exams", body: "The central library will remain open until midnight from July 20 through August 5 to support exam preparation.", category: "General", audience: "ALL" as const, pinned: false },
    { title: "Submit internal assessment marks by July 15", body: "All course instructors must upload internal assessment marks for the current cycle before July 15. Late submissions require HOD approval.", category: "Academic", audience: "FACULTY" as const, pinned: false },
  ];
  await prisma.notice.deleteMany({});
  await prisma.notice.createMany({ data: notices });
  console.log(`✓ Notices seeded (${notices.length})`);

  // --- Academic records for the demo student --------------------------------
  // Attendance for the current (5th) semester + completed grades for sems 1 - 4,
  // so the portal's Attendance and Results modules render real data.
  if (studentId) {
    const attendance = [
      { subject: "Data Structures & Algorithms", semester: 5, conducted: 48, attended: 45 },
      { subject: "Operating Systems", semester: 5, conducted: 50, attended: 41 },
      { subject: "Database Management Systems", semester: 5, conducted: 46, attended: 44 },
      { subject: "Computer Networks", semester: 5, conducted: 44, attended: 35 },
      { subject: "Theory of Computation", semester: 5, conducted: 42, attended: 40 },
      { subject: "Software Engineering", semester: 5, conducted: 40, attended: 38 },
    ];

    const grades = [
      // Semester 1
      { subject: "Mathematics I", semester: 1, credits: 4, grade: "A+", points: 9 },
      { subject: "Engineering Physics", semester: 1, credits: 3, grade: "A", points: 8 },
      { subject: "Programming Fundamentals", semester: 1, credits: 4, grade: "O", points: 10 },
      { subject: "Engineering Graphics", semester: 1, credits: 2, grade: "A", points: 8 },
      // Semester 2
      { subject: "Mathematics II", semester: 2, credits: 4, grade: "A", points: 8 },
      { subject: "Engineering Chemistry", semester: 2, credits: 3, grade: "B+", points: 7 },
      { subject: "Data Structures", semester: 2, credits: 4, grade: "O", points: 10 },
      { subject: "Basic Electronics", semester: 2, credits: 3, grade: "A+", points: 9 },
      // Semester 3
      { subject: "Discrete Mathematics", semester: 3, credits: 4, grade: "A+", points: 9 },
      { subject: "Object-Oriented Programming", semester: 3, credits: 4, grade: "O", points: 10 },
      { subject: "Digital Logic Design", semester: 3, credits: 3, grade: "A", points: 8 },
      { subject: "Computer Organization", semester: 3, credits: 3, grade: "A+", points: 9 },
      // Semester 4
      { subject: "Design & Analysis of Algorithms", semester: 4, credits: 4, grade: "O", points: 10 },
      { subject: "Database Management Systems", semester: 4, credits: 4, grade: "A+", points: 9 },
      { subject: "Operating Systems", semester: 4, credits: 4, grade: "A", points: 8 },
      { subject: "Microprocessors", semester: 4, credits: 3, grade: "B+", points: 7 },
    ];

    await prisma.attendanceRecord.deleteMany({ where: { studentId } });
    await prisma.attendanceRecord.createMany({
      data: attendance.map((a) => ({ ...a, studentId })),
    });
    await prisma.grade.deleteMany({ where: { studentId } });
    await prisma.grade.createMany({
      data: grades.map((g) => ({ ...g, studentId })),
    });
    console.log(
      `✓ Academic records seeded for student (${attendance.length} attendance, ${grades.length} grades)`
    );
  }

  // --- Admissions applications (review queue demo) --------------------------
  const applications = [
    { name: "Isha Verma", email: "isha.verma@example.com", phone: "+91 98765 43210", program: "B.Tech - Computer Science & Engineering", message: "Strong interest in AI/ML. JEE percentile 96.4.", status: "NEW" as const },
    { name: "Karthik Nair", email: "karthik.nair@example.com", phone: "+91 90123 45678", program: "MBA", message: "Two years of work experience in fintech. CAT 92%ile.", status: "REVIEWING" as const },
    { name: "Sneha Patil", email: "sneha.patil@example.com", phone: "+91 99887 76655", program: "B.Tech - Data Science & AI", message: "National-level Olympiad medallist.", status: "ACCEPTED" as const },
  ];
  await prisma.application.deleteMany({});
  await prisma.application.createMany({ data: applications });
  console.log(`✓ Applications seeded (${applications.length})`);

  // --- Placement drives (portal placements module) --------------------------
  const drives = [
    { company: "Google", role: "Software Engineer, University Grad", ctcLabel: "₹42 LPA", location: "Bengaluru / Hyderabad", eligibility: "CSE, ECE, DSAI · no active backlogs", minCgpa: 8, description: "Full-stack and systems roles across Search, Cloud, and Android. Two coding rounds + a system-design and behavioral interview.", deadline: new Date("2026-07-20T23:59:00Z"), order: 0 },
    { company: "Microsoft", role: "SDE I", ctcLabel: "₹38 LPA", location: "Hyderabad", eligibility: "All B.Tech branches · 70%+ aggregate", minCgpa: 7.5, description: "Product engineering across Azure and M365. Online assessment followed by three technical rounds.", deadline: new Date("2026-07-25T23:59:00Z"), order: 1 },
    { company: "Goldman Sachs", role: "Technology Analyst", ctcLabel: "₹26 LPA", location: "Bengaluru", eligibility: "CSE, ECE, DSAI · CGPA 7.5+", minCgpa: 7.5, description: "Engineering for global markets and risk platforms. Aptitude + coding + two technical/HR rounds.", deadline: new Date("2026-08-02T23:59:00Z"), order: 2 },
    { company: "Nvidia", role: "Deep Learning Intern → FTE", ctcLabel: "₹32 LPA", location: "Pune / Remote", eligibility: "DSAI, CSE · strong ML fundamentals", minCgpa: 8.5, description: "GPU-accelerated deep-learning research and CUDA tooling. Portfolio review + technical deep-dive.", deadline: new Date("2026-08-10T23:59:00Z"), order: 3 },
    { company: "Deloitte", role: "Analyst - Consulting", ctcLabel: "₹12 LPA", location: "Multiple", eligibility: "All branches · 60%+ aggregate", minCgpa: 6, description: "Technology and strategy consulting track. Group discussion + case + HR interview.", deadline: new Date("2026-08-15T23:59:00Z"), order: 4 },
  ];
  await prisma.placementDrive.deleteMany({});
  await prisma.placementDrive.createMany({ data: drives });
  console.log(`✓ Placement drives seeded (${drives.length})`);

  // --- Digital library catalog ----------------------------------------------
  const library = [
    { title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest, Stein", type: "BOOK" as const, subject: "Computer Science", year: 2022, available: true },
    { title: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne", type: "BOOK" as const, subject: "Computer Science", year: 2018, available: true },
    { title: "Deep Learning", author: "Goodfellow, Bengio, Courville", type: "EBOOK" as const, subject: "Data Science & AI", year: 2016, available: true },
    { title: "Database System Concepts", author: "Silberschatz, Korth, Sudarshan", type: "BOOK" as const, subject: "Computer Science", year: 2019, available: false },
    { title: "IEEE Transactions on Neural Networks", author: "IEEE", type: "JOURNAL" as const, subject: "Data Science & AI", year: 2025, available: true },
    { title: "Data Structures - End-Sem 2025", author: "Examination Cell", type: "PAPER" as const, subject: "Computer Science", year: 2025, available: true },
    { title: "Computer Networks - Mid-Sem 2025", author: "Examination Cell", type: "PAPER" as const, subject: "Computer Science", year: 2025, available: true },
    { title: "Signals & Systems - Lecture Notes", author: "Dr. Arjun Desai", type: "NOTES" as const, subject: "Electronics & Communication", year: 2024, available: true },
    { title: "Thermodynamics", author: "P.K. Nag", type: "EBOOK" as const, subject: "Mechanical Engineering", year: 2017, available: true },
    { title: "Journal of Biotechnology", author: "Elsevier", type: "JOURNAL" as const, subject: "Biotechnology", year: 2025, available: true },
  ];
  await prisma.libraryResource.deleteMany({});
  await prisma.libraryResource.createMany({
    data: library.map((r, order) => ({ ...r, order })),
  });
  console.log(`✓ Library resources seeded (${library.length})`);

  // --- Alumni directory -----------------------------------------------------
  const alumni = [
    { name: "Ananya Rao", batchYear: 2024, program: "B.Tech CSE", company: "Google", role: "Software Engineer", location: "Bengaluru", quote: "Veritas taught me to think in systems - I shipped on day one.", photoUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80", featured: true },
    { name: "Rohan Mehta", batchYear: 2023, program: "B.Tech ECE", company: "MIT", role: "PhD Candidate", location: "Cambridge, USA", quote: "As an undergrad I co-authored two papers - that changed my trajectory.", photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80", featured: true },
    { name: "Priya Nair", batchYear: 2024, program: "MBA", company: "Microsoft", role: "Product Manager", location: "Hyderabad", quote: "The placement cell treated my career like their KPI.", photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80", featured: true },
    { name: "Karan Singh", batchYear: 2022, program: "B.Tech Mechanical", company: "Tesla", role: "Powertrain Engineer", location: "Berlin", quote: "" },
    { name: "Sara Thomas", batchYear: 2021, program: "B.Tech DSAI", company: "Nvidia", role: "Deep Learning Engineer", location: "Pune", quote: "" },
    { name: "Vikram Iyer", batchYear: 2020, program: "MBA", company: "McKinsey & Co.", role: "Engagement Manager", location: "Mumbai", quote: "" },
    { name: "Neha Gupta", batchYear: 2023, program: "B.Tech CSE", company: "Stripe", role: "Backend Engineer", location: "Remote", quote: "" },
    { name: "Aditya Menon", batchYear: 2019, program: "B.Tech Biotech", company: "Genentech", role: "Research Associate", location: "San Francisco", quote: "" },
  ];
  await prisma.alumni.deleteMany({});
  await prisma.alumni.createMany({
    data: alumni.map((a, order) => ({ ...a, order })),
  });
  console.log(`✓ Alumni seeded (${alumni.length})`);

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
