import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma, type Role } from "@collegeos/db";

import { asyncHandler, HttpError } from "../lib/http";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middleware/auth";
import { loginSchema } from "../schemas";
import { env } from "../env";

const router = Router();
const DEMO_PORTAL_PASSWORD = "Portal123!";
const DEMO_PORTAL_USERS: Record<
  string,
  { name: string; role: Exclude<Role, "ADMIN"> }
> = {
  "student@veritas.edu": { name: "Aarav Sharma", role: "STUDENT" },
  "faculty@veritas.edu": { name: "Dr. Meera Krishnan", role: "FACULTY" },
  "hod@veritas.edu": { name: "Prof. Arjun Desai", role: "HOD" },
  "placement@veritas.edu": {
    name: "Ms. Kavya Reddy",
    role: "PLACEMENT_OFFICER",
  },
};

function publicUser(u: {
  id: string;
  email: string;
  name: string;
  role: string;
}) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

async function ensureDemoPortalUser(email: string, password: string) {
  const demoUser = DEMO_PORTAL_USERS[email];
  if (!env.demoPortalLoginEnabled || !demoUser || password !== DEMO_PORTAL_PASSWORD) {
    return null;
  }

  const passwordHash = await bcrypt.hash(DEMO_PORTAL_PASSWORD, 10);
  return prisma.user.upsert({
    where: { email },
    update: {
      name: demoUser.name,
      role: demoUser.role,
      passwordHash,
      isActive: true,
    },
    create: {
      email,
      name: demoUser.name,
      role: demoUser.role,
      passwordHash,
      isActive: true,
    },
  });
}

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.toLowerCase();

    let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    const ok = user?.isActive
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!ok) {
      user = await ensureDemoPortalUser(normalizedEmail, password);
    }

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    res.json({ token, user: publicUser(user) });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
    });
    if (!user) throw new HttpError(404, "User not found");
    res.json({ user: publicUser(user) });
  })
);

export default router;
