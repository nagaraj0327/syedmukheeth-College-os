import type { NextFunction, Request, Response } from "express";
import { prisma } from "@collegeos/db";

import { HttpError } from "../lib/http";
import { verifyToken, type JwtPayload } from "../lib/jwt";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/** Requires a valid Bearer token; attaches the decoded user to req.user. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new HttpError(401, "Authentication required"));
  }

  let tokenUser: JwtPayload;
  try {
    tokenUser = verifyToken(header.slice(7));
  } catch {
    return next(new HttpError(401, "Invalid or expired token"));
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: tokenUser.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (!user?.isActive) {
      return next(new HttpError(401, "Invalid or expired token"));
    }

    req.user = { sub: user.id, email: user.email, role: user.role };
    return next();
  } catch (err) {
    return next(err);
  }
}

/** Requires the authenticated user to hold one of the given roles. */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new HttpError(401, "Authentication required");
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, "You do not have access to this resource");
    }
    next();
  };
}
