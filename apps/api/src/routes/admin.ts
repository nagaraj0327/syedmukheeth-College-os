import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@collegeos/db";

import { adminCrudRouter } from "../lib/crud";
import { triggerRevalidate } from "../lib/revalidate";
import { asyncHandler, HttpError, notFound } from "../lib/http";
import { requireAuth, requireRole } from "../middleware/auth";
import { slugify } from "../lib/slug";
import { env, uploadsEnabled } from "../env";
import {
  newsCreate,
  newsUpdate,
  noticeCreate,
  noticeUpdate,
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
  placementDriveCreate,
  placementDriveUpdate,
  libraryResourceCreate,
  libraryResourceUpdate,
  alumniCreate,
  alumniUpdate,
  applicationCreate,
  applicationUpdate,
  settingUpdate,
  userCreate,
  userUpdate,
  passwordReset,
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
  "/notices",
  adminCrudRouter({
    model: prisma.notice,
    resource: "Notice",
    createSchema: noticeCreate,
    updateSchema: noticeUpdate,
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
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

router.use(
  "/placement-drives",
  adminCrudRouter({
    model: prisma.placementDrive,
    resource: "Placement drive",
    createSchema: placementDriveCreate,
    updateSchema: placementDriveUpdate,
    orderBy: [{ isOpen: "desc" }, { order: "asc" }],
  })
);

router.use(
  "/alumni",
  adminCrudRouter({
    model: prisma.alumni,
    resource: "Alumni",
    createSchema: alumniCreate,
    updateSchema: alumniUpdate,
    orderBy: [{ order: "asc" }, { batchYear: "desc" }],
  })
);

router.use(
  "/library-resources",
  adminCrudRouter({
    model: prisma.libraryResource,
    resource: "Library resource",
    createSchema: libraryResourceCreate,
    updateSchema: libraryResourceUpdate,
    orderBy: { order: "asc" },
  })
);

router.use(
  "/applications",
  adminCrudRouter({
    model: prisma.application,
    resource: "Application",
    createSchema: applicationCreate,
    updateSchema: applicationUpdate,
    orderBy: { createdAt: "desc" },
  })
);

// --- Analytics overview (ADMIN dashboard) -----------------------------------
const overview = Router();
overview.use(requireAuth, requireRole("ADMIN"));

overview.get(
  "/",
  asyncHandler(async (_req, res) => {
    const [
      news,
      notices,
      applications,
      events,
      departments,
      courses,
      faculty,
      stats,
      recruiters,
      placementDrives,
      alumni,
      libraryResources,
      testimonials,
      gallery,
      banners,
      appsByStatusRaw,
      usersByRoleRaw,
      openDrives,
    ] = await Promise.all([
      prisma.news.count(),
      prisma.notice.count(),
      prisma.application.count(),
      prisma.event.count(),
      prisma.department.count(),
      prisma.course.count(),
      prisma.faculty.count(),
      prisma.stat.count(),
      prisma.recruiter.count(),
      prisma.placementDrive.count(),
      prisma.alumni.count(),
      prisma.libraryResource.count(),
      prisma.testimonial.count(),
      prisma.galleryImage.count(),
      prisma.banner.count(),
      prisma.application.groupBy({ by: ["status"], _count: true }),
      prisma.user.groupBy({ by: ["role"], _count: true }),
      prisma.placementDrive.count({ where: { isOpen: true } }),
    ]);

    // Keyed to match the admin resource keys so the dashboard cards can read
    // counts directly from a single response.
    const counts: Record<string, number> = {
      news,
      notices,
      applications,
      events,
      departments,
      courses,
      faculty,
      stats,
      recruiters,
      "placement-drives": placementDrives,
      alumni,
      "library-resources": libraryResources,
      testimonials,
      gallery,
      banners,
    };

    const applicationsByStatus = Object.fromEntries(
      appsByStatusRaw.map((r) => [r.status, r._count])
    );
    const usersByRole = Object.fromEntries(
      usersByRoleRaw.map((r) => [r.role, r._count])
    );
    const totalUsers = usersByRoleRaw.reduce((s, r) => s + r._count, 0);

    res.json({
      data: { counts, applicationsByStatus, usersByRole, totalUsers, openDrives },
    });
  })
);

router.use("/stats-overview", overview);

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
    triggerRevalidate();
    res.json({ data: item });
  })
);

router.use("/settings", settings);

// --- User & access management -----------------------------------------------
// Bespoke (not the generic CRUD factory) because of password hashing and the
// safety rails that stop an admin from locking everyone — or themselves — out.
const users = Router();
users.use(requireAuth, requireRole("ADMIN"));

/** Fields safe to return to the client — never the password hash. */
const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

/** Number of admins who can currently sign in (active + ADMIN role). */
function countActiveAdmins() {
  return prisma.user.count({ where: { role: "ADMIN", isActive: true } });
}

users.get(
  "/",
  asyncHandler(async (_req, res) => {
    const data = await prisma.user.findMany({
      select: userSelect,
      orderBy: { createdAt: "desc" },
    });
    res.json({ data });
  })
);

users.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = userCreate.parse(req.body);
    const email = input.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new HttpError(409, "A user with that email already exists");

    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email,
        passwordHash,
        role: input.role,
        isActive: input.isActive,
      },
      select: userSelect,
    });
    res.status(201).json({ data: created });
  })
);

users.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const input = userUpdate.parse(req.body);
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) throw notFound("User");

    const isSelf = req.user!.sub === target.id;
    const demoting = input.role !== undefined && input.role !== target.role && target.role === "ADMIN";
    const deactivating = input.isActive === false && target.isActive;

    // Self-protection: an admin can't strip their own access.
    if (isSelf && demoting) {
      throw new HttpError(400, "You can't change your own role");
    }
    if (isSelf && deactivating) {
      throw new HttpError(400, "You can't deactivate your own account");
    }

    // Org-protection: never remove the last admin who can sign in.
    if ((demoting || deactivating) && (await countActiveAdmins()) <= 1) {
      throw new HttpError(400, "This is the last active admin — promote another admin first");
    }

    const data: Record<string, unknown> = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.role !== undefined) data.role = input.role;
    if (input.isActive !== undefined) data.isActive = input.isActive;
    if (input.email !== undefined) {
      const email = input.email.toLowerCase();
      if (email !== target.email) {
        const clash = await prisma.user.findUnique({ where: { email } });
        if (clash) throw new HttpError(409, "A user with that email already exists");
        data.email = email;
      }
    }
    if (input.password !== undefined) {
      data.passwordHash = await bcrypt.hash(input.password, 10);
    }

    const updated = await prisma.user.update({
      where: { id: target.id },
      data,
      select: userSelect,
    });
    res.json({ data: updated });
  })
);

users.post(
  "/:id/reset-password",
  asyncHandler(async (req, res) => {
    const { password } = passwordReset.parse(req.body);
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) throw notFound("User");

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: target.id },
      data: { passwordHash },
    });
    res.status(204).end();
  })
);

users.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) throw notFound("User");

    if (req.user!.sub === target.id) {
      throw new HttpError(400, "You can't delete your own account");
    }
    if (
      target.role === "ADMIN" &&
      target.isActive &&
      (await countActiveAdmins()) <= 1
    ) {
      throw new HttpError(400, "This is the last active admin — promote another admin first");
    }

    await prisma.user.delete({ where: { id: target.id } });
    res.status(204).end();
  })
);

router.use("/users", users);

// --- Image uploads (Cloudinary signed direct-upload) ------------------------
// The browser uploads the file straight to Cloudinary; we only mint a short
// signature here so the API secret never leaves the server.
const uploads = Router();
uploads.use(requireAuth, requireRole("ADMIN"));

uploads.post(
  "/sign",
  asyncHandler(async (_req, res) => {
    if (!uploadsEnabled()) {
      throw new HttpError(503, "Image uploads are not configured");
    }
    const { cloudName, apiKey, apiSecret, folder } = env.cloudinary;
    const timestamp = Math.floor(Date.now() / 1000);

    // Cloudinary signs the alphabetically-sorted params (excluding file/api_key)
    // joined as key=value&… with the API secret appended, hashed with SHA-1.
    const toSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(toSign + apiSecret)
      .digest("hex");

    res.json({ data: { cloudName, apiKey, timestamp, folder, signature } });
  })
);

router.use("/uploads", uploads);

export default router;
