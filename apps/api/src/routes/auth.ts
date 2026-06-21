import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "@collegeos/db";

import { asyncHandler, HttpError } from "../lib/http";
import { signToken } from "../lib/jwt";
import { requireAuth } from "../middleware/auth";
import { loginSchema } from "../schemas";

const router = Router();

function publicUser(u: {
  id: string;
  email: string;
  name: string;
  role: string;
}) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new HttpError(401, "Invalid email or password");
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new HttpError(401, "Invalid email or password");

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
