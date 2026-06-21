import { Router } from "express";
import { prisma } from "@collegeos/db";

import { asyncHandler } from "../lib/http";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

// Everything under /api/portal requires a signed-in user (any role).
router.use(requireAuth);

/** Notice audiences visible to each role. */
function audiencesFor(role: string): ("ALL" | "STUDENT" | "FACULTY")[] {
  switch (role) {
    case "STUDENT":
      return ["ALL", "STUDENT"];
    case "FACULTY":
    case "HOD":
      return ["ALL", "FACULTY"];
    // PLACEMENT_OFFICER and ADMIN oversee everything.
    default:
      return ["ALL", "STUDENT", "FACULTY"];
  }
}

/** Notices targeted to the signed-in user's role. Pinned first, then newest. */
router.get(
  "/notices",
  asyncHandler(async (req, res) => {
    const data = await prisma.notice.findMany({
      where: {
        isPublished: true,
        audience: { in: audiencesFor(req.user!.role) },
      },
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    });
    res.json({ data });
  })
);

/** Published courses with their department — used by the portal Courses module. */
router.get(
  "/courses",
  asyncHandler(async (_req, res) => {
    const data = await prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { order: "asc" },
      include: { department: { select: { name: true, slug: true } } },
    });
    res.json({ data });
  })
);

/** Attendance for the signed-in student, grouped by semester (newest first). */
router.get(
  "/attendance",
  asyncHandler(async (req, res) => {
    const data = await prisma.attendanceRecord.findMany({
      where: { studentId: req.user!.sub },
      orderBy: [{ semester: "desc" }, { subject: "asc" }],
    });
    res.json({ data });
  })
);

/** Results (graded subjects) for the signed-in student, newest semester first. */
router.get(
  "/results",
  asyncHandler(async (req, res) => {
    const data = await prisma.grade.findMany({
      where: { studentId: req.user!.sub },
      orderBy: [{ semester: "desc" }, { subject: "asc" }],
    });
    res.json({ data });
  })
);

/** Open placement drives, ordered for display. Visible to any signed-in user. */
router.get(
  "/placements",
  asyncHandler(async (_req, res) => {
    const data = await prisma.placementDrive.findMany({
      where: { isOpen: true },
      orderBy: { order: "asc" },
    });
    res.json({ data });
  })
);

/** Student roster — visible to faculty, HODs, and admins only. */
router.get(
  "/students",
  requireRole("FACULTY", "HOD", "ADMIN"),
  asyncHandler(async (_req, res) => {
    const data = await prisma.user.findMany({
      where: { role: "STUDENT" },
      select: { id: true, name: true, email: true, isActive: true, createdAt: true },
      orderBy: { name: "asc" },
    });
    res.json({ data });
  })
);

export default router;
