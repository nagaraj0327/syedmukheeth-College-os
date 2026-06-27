import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value =
    process.env[name] ?? (process.env.NODE_ENV === "production" ? undefined : fallback);
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd: process.env.NODE_ENV === "production",
  corsOrigins: (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret: required("JWT_SECRET", "dev-insecure-secret-change-me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  demoPortalLoginEnabled: process.env.DEMO_PORTAL_LOGIN !== "false",
  // AI assistant (Google Gemini). Multiple keys are rotated on failure to ride
  // out free-tier rate limits. Empty = assistant disabled (degrades gracefully).
  geminiApiKeys: (process.env.GEMINI_API_KEYS ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean),
  geminiModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  // Cloudinary image uploads. Admins upload via signed requests (the secret
  // never leaves the server). Empty = uploads disabled (the CMS keeps URL paste).
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    apiKey: process.env.CLOUDINARY_API_KEY ?? "",
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? "",
    folder: process.env.CLOUDINARY_FOLDER ?? "collegeos",
  },
  // On-demand revalidation: after an admin write, the API pings the web app so
  // CMS edits go live instantly. Both empty = falls back to time-based ISR.
  revalidate: {
    webUrl: process.env.WEB_URL ?? "",
    revalidateSecret: process.env.REVALIDATE_SECRET ?? "",
  },
};

/** True when Cloudinary credentials are configured for signed uploads. */
export function uploadsEnabled(): boolean {
  const c = env.cloudinary;
  return Boolean(c.cloudName && c.apiKey && c.apiSecret);
}
