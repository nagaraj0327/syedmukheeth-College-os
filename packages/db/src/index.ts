import { PrismaClient } from "@prisma/client";

/**
 * Shared Prisma client (singleton). Reused across the API and any other
 * workspace that needs DB access. Guards against exhausting connections
 * during dev hot-reload.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

// Re-export generated types/enums so consumers import from one place.
export * from "@prisma/client";
