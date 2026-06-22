import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { env } from "./env";
import { errorHandler, notFoundHandler } from "./middleware/error";
import authRoutes from "./routes/auth";
import adminRoutes from "./routes/admin";
import publicRoutes from "./routes/public";
import portalRoutes from "./routes/portal";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());

  // Allow the explicitly-configured origins (CORS_ORIGIN), any *.vercel.app
  // deployment (production + previews), and localhost during development.
  const allowOrigin = (origin: string | undefined): boolean => {
    if (!origin) return true; // non-browser clients (curl, health checks)
    if (env.corsOrigins.includes(origin)) return true;
    try {
      const { hostname } = new URL(origin);
      if (hostname === "localhost" || hostname === "127.0.0.1") return true;
      if (hostname.endsWith(".vercel.app")) return true;
    } catch {
      return false;
    }
    return false;
  };

  app.use(
    cors({
      // Reject by omitting CORS headers (browser blocks it) rather than
      // throwing, which would surface as a noisy 500.
      origin: (origin, cb) => cb(null, allowOrigin(origin)),
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  if (!env.isProd) app.use(morgan("dev"));

  // Throttle auth attempts to slow brute-forcing.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get("/health", (_req, res) => res.json({ status: "ok", uptime: process.uptime() }));

  app.use("/api/auth", authLimiter, authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/portal", portalRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
