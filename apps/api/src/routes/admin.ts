import { Router } from "express";
import { prisma } from "@collegeos/db";

import { adminCrudRouter } from "../lib/crud";
import { asyncHandler, notFound } from "../lib/http";
import { requireAuth, requireRole } from "../middleware/auth";
import { slugify } from "../lib/slug";
import {
  newsCreate,
  newsUpdate,
  eventCreate,
  eventUpdate,
  departmentCreate,
  departmentUpdate,
  courseCreate,
  courseUpdate,
  facultyCreate,
  facultyUpdate,
  statCreate,
  statUpdate,
  recruiterCreate,
  recruiterUpdate,
  testimonialCreate,
  testimonialUpdate,
  galleryCreate,
  galleryUpdate,
  bannerCreate,
  bannerUpdate,
  settingUpdate,
} from "../schemas";

const router = Router();

/** Adds a slug derived from `title`/`name` when one isn't already present. */
const withSlug =
  (field: "title" | "name") =>
  (data: Record<string, unknown>): Record<string, unknown> => {
    const source = data[field];
    if (typeof source === "string" && source.length > 0) {
      return { ...data, slug: slugify(source) };
    }
    return data;
  };

router.use(
  "/news",
  adminCrudRouter({
    model: prisma.news,
    resource: "News",
    createSchema: newsCreate,
    updateSchema: newsUpdate,
    orderBy: { publishedAt: "desc" },
    transform: withSlug("title"),
  })
);

router.use(
  "/events",
  adminCrudRouter({
    model: prisma.event,
    resource: "Event",
    createSchema: eventCreate,
    updateSchema: eventUpdate,
    orderBy: { startsAt: "asc" },
    transform: withSlug("title"),
  })
);

router.use(
  "/departments",
  adminCrudRouter({
    model: prisma.department,
    resource: "Department",
    createSchema: departmentCreate,
    updateSchema: departmentUpdate,
    orderBy: { order: "asc" },
    transform: withSlug("name"),
  })
);

router.use(
  "/courses",
  adminCrudRouter({
    model: prisma.course,
    resource: "Course",
    createSchema: courseCreate,
    updateSchema: courseUpdate,
    orderBy: { order: "asc" },
    transform: withSlug("title"),
  })
);

router.use(
  "/faculty",
  adminCrudRouter({
    model: prisma.faculty,
    resource: "Faculty",
    createSchema: facultyCreate,
    updateSchema: facultyUpdate,
    orderBy: { order: "asc" },
  })
);

router.use(
  "/stats",
  adminCrudRouter({
    model: prisma.stat,
    resource: "Stat",
    createSchema: statCreate,
    updateSchema: statUpdate,
    orderBy: [{ group: "asc" }, { order: "asc" }],
  })
);

router.use(
  "/recruiters",
  adminCrudRouter({
    model: prisma.recruiter,
    resource: "Recruiter",
    createSchema: recruiterCreate,
    updateSchema: recruiterUpdate,
    orderBy: { order: "asc" },
  })
);

router.use(
  "/testimonials",
  adminCrudRouter({
    model: prisma.testimonial,
    resource: "Testimonial",
    createSchema: testimonialCreate,
    updateSchema: testimonialUpdate,
    orderBy: { order: "asc" },
  })
);

router.use(
  "/gallery",
  adminCrudRouter({
    model: prisma.galleryImage,
    resource: "Gallery image",
    createSchema: galleryCreate,
    updateSchema: galleryUpdate,
    orderBy: { order: "asc" },
  })
);

router.use(
  "/banners",
  adminCrudRouter({
    model: prisma.banner,
    resource: "Banner",
    createSchema: bannerCreate,
    updateSchema: bannerUpdate,
    orderBy: { order: "asc" },
  })
);

// --- Settings (key/value, upsert by key) -----------------------------------
const settings = Router();
settings.use(requireAuth, requireRole("ADMIN"));

settings.get(
  "/",
  asyncHandler(async (_req, res) => {
    const data = await prisma.setting.findMany({ orderBy: { key: "asc" } });
    res.json({ data });
  })
);

settings.get(
  "/:key",
  asyncHandler(async (req, res) => {
    const item = await prisma.setting.findUnique({
      where: { key: req.params.key },
    });
    if (!item) throw notFound("Setting");
    res.json({ data: item });
  })
);

settings.put(
  "/:key",
  asyncHandler(async (req, res) => {
    const { value } = settingUpdate.parse(req.body);
    const item = await prisma.setting.upsert({
      where: { key: req.params.key },
      update: { value },
      create: { key: req.params.key, value },
    });
    res.json({ data: item });
  })
);

router.use("/settings", settings);

export default router;
