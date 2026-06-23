import { Router } from "express";
import rateLimit from "express-rate-limit";
import { prisma } from "@collegeos/db";

import { asyncHandler, HttpError } from "../lib/http";
import { applicationCreate, assistantMessage } from "../schemas";
import { askGemini, assistantEnabled, type ChatTurn } from "../lib/gemini";

const router = Router();

// Throttle anonymous form submissions to deter spam/abuse.
const submitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions. Please try again later." },
});

// Assistant gets a looser budget than form submits, but still capped.
const assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "You're sending messages too quickly. Please slow down." },
});

/** Builds a compact, grounded knowledge string from live DB content. */
async function buildAssistantContext(): Promise<string> {
  const [settings, courses, stats, openDrives, notices] = await Promise.all([
    prisma.setting.findMany(),
    prisma.course.findMany({ where: { isPublished: true }, orderBy: { order: "asc" } }),
    prisma.stat.findMany({ orderBy: [{ group: "asc" }, { order: "asc" }] }),
    prisma.placementDrive.findMany({ where: { isOpen: true }, orderBy: { order: "asc" }, take: 8 }),
    prisma.notice.findMany({ where: { isPublished: true }, orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }], take: 5 }),
  ]);

  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value])) as Record<string, Record<string, string>>;
  const contact = settingsMap.contact ?? {};

  const lines: string[] = [];
  lines.push("PROGRAMS:");
  for (const c of courses) {
    lines.push(`- ${c.title} (${c.level}, ${c.durationLabel}, ${c.seats} seats)`);
  }
  lines.push("\nKEY STATS:");
  for (const s of stats) {
    lines.push(`- ${s.label}: ${s.prefix}${s.value}${s.suffix}`);
  }
  lines.push("\nOPEN PLACEMENT DRIVES:");
  for (const d of openDrives) {
    lines.push(`- ${d.company} — ${d.role}${d.ctcLabel ? ` (${d.ctcLabel})` : ""}`);
  }
  lines.push("\nRECENT NOTICES:");
  for (const n of notices) {
    lines.push(`- [${n.category}] ${n.title}`);
  }
  lines.push("\nCONTACT:");
  lines.push(`- Email: ${contact.email ?? "admissions@veritas.edu"}`);
  lines.push(`- Phone: ${contact.phone ?? "+91 90000 12345"}`);
  lines.push(`- Address: ${contact.address ?? "Veritas Campus, Hyderabad"}`);

  return lines.join("\n");
}

/**
 * AI assistant (Google Gemini). Answers prospective-student / student questions
 * grounded in live site content. Degrades gracefully when no key is configured.
 */
router.post(
  "/assistant",
  assistantLimiter,
  asyncHandler(async (req, res) => {
    if (!assistantEnabled()) {
      throw new HttpError(503, "The assistant is currently unavailable.");
    }

    const { message, history } = assistantMessage.parse(req.body);
    const context = await buildAssistantContext();

    const system = [
      "You are the friendly admissions & student-help assistant for Veritas Institute of Technology, an Indian engineering university.",
      "Answer questions about admissions, programs, fees, placements, campus life, events, and the digital library.",
      "Be concise, warm, and helpful. Use only the facts below; if something isn't covered, say you're not sure and point the user to the admissions team. Never invent specific figures, dates, or guarantees.",
      "Format replies as short paragraphs or compact bullet lists. Keep responses under ~150 words.",
      "\n--- VERITAS FACTS ---\n" + context,
    ].join("\n");

    const turns: ChatTurn[] = [...history, { role: "user", text: message }];
    const reply = await askGemini(system, turns);

    res.json({ data: { reply } });
  })
);

/** Public admissions application submission (no auth). */
router.post(
  "/applications",
  submitLimiter,
  asyncHandler(async (req, res) => {
    const parsed = applicationCreate.parse(req.body);
    const created = await prisma.application.create({ data: parsed });
    // Don't echo the full record back to anonymous callers.
    res.status(201).json({ data: { id: created.id, status: created.status } });
  })
);

/**
 * Aggregate payload the public site needs to render the landing page in a
 * single request. Only published / active records are returned.
 */
router.get(
  "/content",
  asyncHandler(async (_req, res) => {
    const [
      settings,
      stats,
      courses,
      departments,
      recruiters,
      testimonials,
      gallery,
      news,
      events,
      banners,
    ] = await Promise.all([
      prisma.setting.findMany(),
      prisma.stat.findMany({ orderBy: [{ group: "asc" }, { order: "asc" }] }),
      prisma.course.findMany({
        where: { isPublished: true },
        orderBy: { order: "asc" },
      }),
      prisma.department.findMany({ orderBy: { order: "asc" } }),
      prisma.recruiter.findMany({ orderBy: { order: "asc" } }),
      prisma.testimonial.findMany({
        where: { isPublished: true },
        orderBy: { order: "asc" },
      }),
      prisma.galleryImage.findMany({ orderBy: { order: "asc" } }),
      prisma.news.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        take: 6,
      }),
      prisma.event.findMany({
        where: { isPublished: true },
        orderBy: { startsAt: "asc" },
        take: 6,
      }),
      prisma.banner.findMany({
        where: { isActive: true },
        orderBy: { order: "asc" },
      }),
    ]);

    const settingsMap = Object.fromEntries(
      settings.map((s: any) => [s.key, s.value])
    );

    res.json({
      settings: settingsMap,
      stats,
      courses,
      departments,
      recruiters,
      testimonials,
      gallery,
      news,
      events,
      banners,
    });
  })
);

/**
 * Lightweight site-wide config (branding + navigation) read by the root layout
 * on every page. Kept separate from /content so per-page chrome doesn't pull the
 * full landing aggregate. Returns null for unset keys (the web falls back to its
 * bundled defaults).
 */
router.get(
  "/site-config",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.setting.findMany({
      where: { key: { in: ["branding", "navigation"] } },
    });
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    res.json({
      branding: map.branding ?? null,
      navigation: map.navigation ?? null,
    });
  })
);

/**
 * Editable copy for a public page (e.g. About). Stored as the `page:<key>`
 * Setting. Returns null when unset so the web falls back to its built-in copy.
 */
router.get(
  "/page/:key",
  asyncHandler(async (req, res) => {
    const setting = await prisma.setting.findUnique({
      where: { key: `page:${req.params.key}` },
    });
    res.json({ data: setting?.value ?? null });
  })
);

router.get(
  "/alumni",
  asyncHandler(async (_req, res) => {
    const data = await prisma.alumni.findMany({
      orderBy: [{ order: "asc" }, { batchYear: "desc" }, { name: "asc" }],
    });
    res.json({ data });
  })
);

router.get(
  "/courses",
  asyncHandler(async (_req, res) => {
    const data = await prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { order: "asc" },
      include: { department: { select: { name: true, slug: true, hodName: true } } },
    });
    res.json({ data });
  })
);

router.get(
  "/courses/:slug",
  asyncHandler(async (req, res) => {
    const course = await prisma.course.findFirst({
      where: { slug: req.params.slug, isPublished: true },
      include: { department: { select: { name: true, slug: true, hodName: true } } },
    });
    if (!course) throw new HttpError(404, "Course not found");
    res.json({ data: course });
  })
);

router.get(
  "/library",
  asyncHandler(async (_req, res) => {
    const data = await prisma.libraryResource.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
    });
    res.json({ data });
  })
);

router.get(
  "/news",
  asyncHandler(async (_req, res) => {
    const data = await prisma.news.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
    });
    res.json({ data });
  })
);

router.get(
  "/events",
  asyncHandler(async (_req, res) => {
    const data = await prisma.event.findMany({
      where: { isPublished: true },
      orderBy: { startsAt: "asc" },
    });
    res.json({ data });
  })
);

export default router;
