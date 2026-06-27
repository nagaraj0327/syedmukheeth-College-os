import { Router } from "express";
import type { ZodTypeAny } from "zod";

import { asyncHandler, notFound } from "./http";
import { triggerRevalidate } from "./revalidate";
import { requireAuth, requireRole } from "../middleware/auth";

/**
 * Minimal shape of a Prisma model delegate the factory relies on.
 * Args are typed `any` so any concrete Prisma delegate is assignable
 * (Prisma's per-model arg types are invariant and would otherwise reject
 * a structural supertype).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Delegate = {
  findMany: (args?: any) => Promise<any[]>;
  findUnique: (args: any) => Promise<any>;
  create: (args: any) => Promise<any>;
  update: (args: any) => Promise<any>;
  delete: (args: any) => Promise<any>;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

type CrudOptions = {
  model: Delegate;
  resource: string;
  createSchema: ZodTypeAny;
  updateSchema: ZodTypeAny;
  orderBy?: unknown;
  /** Mutates validated data before write (e.g. derive a slug). */
  transform?: (data: Record<string, unknown>) => Record<string, unknown>;
};

/**
 * Builds an admin-only CRUD router (list / read / create / update / delete)
 * for a Prisma model. Protected by JWT + ADMIN role.
 */
export function adminCrudRouter(opts: CrudOptions): Router {
  const router = Router();
  router.use(requireAuth, requireRole("ADMIN"));

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      const data = await opts.model.findMany({ orderBy: opts.orderBy });
      res.json({ data });
    })
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const item = await opts.model.findUnique({ where: { id: req.params.id } });
      if (!item) throw notFound(opts.resource);
      res.json({ data: item });
    })
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const parsed = opts.createSchema.parse(req.body) as Record<string, unknown>;
      const data = opts.transform ? opts.transform(parsed) : parsed;
      const created = await opts.model.create({ data });
      triggerRevalidate();
      res.status(201).json({ data: created });
    })
  );

  router.put(
    "/:id",
    asyncHandler(async (req, res) => {
      const parsed = opts.updateSchema.parse(req.body) as Record<string, unknown>;
      const data = opts.transform ? opts.transform(parsed) : parsed;
      const updated = await opts.model.update({
        where: { id: req.params.id },
        data,
      });
      triggerRevalidate();
      res.json({ data: updated });
    })
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await opts.model.delete({ where: { id: req.params.id } });
      triggerRevalidate();
      res.status(204).end();
    })
  );

  return router;
}
