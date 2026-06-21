import { Router } from "express";
import { prisma } from "@collegeos/db";

import { asyncHandler } from "../lib/http";

const router = Router();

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
