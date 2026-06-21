# AI_HANDOFF.md

> **Single source of truth for AI-to-AI continuity.** Read this first. It is
> designed so a brand-new AI can become productive within 5 minutes.
> Last updated: **2026-06-21**

---

## Project Overview

**What this project is**
CollegeOS — a modern, SaaS-style college digital platform. An npm-workspaces
monorepo intended to be customized and deployed for Degree Colleges, Engineering
Colleges, and Universities. The demo tenant throughout the codebase is
**"Veritas Institute of Technology"**.

**Primary goals**
- Ship a premium, mobile-first, enterprise-grade marketing/landing site.
- Layer on an admin CMS so non-technical staff can edit site content.
- Grow (Phases 3–15) into a full platform: auth/RBAC, student & faculty portals,
  academics, notices, admissions, placements, library, events, alumni,
  analytics, and an AI assistant.
- Quality bar: Linear/Stripe/Apple-grade polish, Lighthouse 95+.

---

## Current State

**Completed**
- **Phase 1 — Public landing site** (`apps/web`). Home + full marketing routes:
  about, academics, admissions, departments, placements, campus-life, events,
  contact, library, alumni. Design system, dark/light theme, animations.
- **Phase 2 — Admin CMS + API**:
  - `apps/api` — Express + Prisma REST API with JWT admin auth, RBAC, zod
    validation, helmet/cors/rate-limit. Routes: `/api/auth`, `/api/public`,
    `/api/admin`.
  - `packages/db` — Prisma schema (PostgreSQL), client export, seed script.
  - Config-driven admin UI at `/admin` (login, dashboard, generic resource
    list + edit, settings).
  - Landing wired to the API via ISR with graceful fallback to bundled seed.

**Partially completed**
- **Public portal shells exist but are stubs**: `/login` and `/zone` pages are
  scaffolding only — no real student/faculty auth or portal functionality yet.

**Not started**
- Phases 3–15: full user auth/RBAC for non-admin roles, student/faculty portals,
  academics module, notices, admissions workflow, placements module, library,
  events module backends, alumni, analytics dashboard, AI assistant.
- Automated tests (none exist anywhere in the repo).
- CI/CD pipeline.
- Cloudinary image upload integration (planned; not wired).

---

## Current Task

Maintenance fix completed this session:
- The hero image was a **dead Unsplash URL** (`photo-1523050854058-8df90110c9f1`
  → HTTP 404), rendering a broken-image icon on the homepage. Replaced with a
  verified-working graduation image (`photo-1627556704302-624286467c65`) in both
  the hero config and the gallery, where the same dead ID was reused.
- Added a **"Designed & built by Syed Mukheeth"** credit (LinkedIn link) to the
  site footer.

Then: established this AI-to-AI handoff documentation system (the six root
`.md` files).

---

## Next Immediate Task

1. **Verify the image + footer fix visually**: run `npm run dev` (web) and load
   `http://localhost:3000` — confirm the hero renders and the footer shows the
   "Syed Mukheeth" LinkedIn credit.
2. Then pick up the **highest-priority roadmap item** (see `TASKS.md` → Pending):
   audit remaining Unsplash URLs for rot, or begin Phase 3 (real auth/RBAC for
   student/faculty).

---

## Important Context

**Assumptions**
- This repo is **not currently a git repository** (no version history). Treat
  every edit as unversioned — be careful, and consider `git init` early.
- Platform is **Windows 11 / PowerShell**. A Bash tool is also available.
- The landing site runs standalone with bundled seed content; the API is only
  needed for live CMS editing.

**Constraints**
- Node `>=20` (root `package.json` engines).
- Tailwind **v4** (CSS-first config, not the v3 `tailwind.config.js` model).
- React **19** + Next **15.3.9** (App Router).
- **Known Next 15 + Windows bug**: `next start` (local prod preview) 404s on
  routes with a nested layout (e.g. `/admin`). Use `next dev` locally; does not
  affect Vercel/Linux deploys.

**Requirements**
- Premium visual quality (see `DECISIONS.md` and the project memory: "elite
  quality, critique-first" — design critique before code).
- Public site must **never break** even if the API is down (graceful fallback is
  a hard requirement — see `apps/web/src/lib/cms.ts`).

---

## Recent Changes

| File | Change |
|------|--------|
| `apps/web/src/lib/cms.ts` | Replaced dead hero Unsplash URL with a working one |
| `apps/web/src/lib/content.ts` | Replaced same dead URL in the gallery array |
| `apps/web/src/components/layout/site-footer.tsx` | Added "Designed & built by Syed Mukheeth" LinkedIn credit |
| `AI_HANDOFF.md`, `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `TASKS.md`, `DECISIONS.md`, `CHANGELOG.md` | Created the handoff documentation system |

---

## Known Bugs

- **Dead remote image URLs (partially fixed).** Unsplash photo IDs can be
  removed upstream at any time. One was already dead (now fixed). The rest of the
  hard-coded Unsplash URLs in `content.ts` should be audited; long term, images
  should move to a controlled store (Cloudinary, per roadmap).
- **`next start` nested-layout 404 on Windows** (documented upstream Next 15
  bug). Workaround: use `next dev`. Not a deploy blocker.

**Technical debt**
- **No tests, no CI** anywhere in the repo.
- **JWT stored in `localStorage`** (`apps/web/src/lib/api-client.ts`) — XSS-
  exposed. Acceptable for an internal admin tool but should harden before
  exposing portals to students.
- **Insecure JWT secret fallback** `"dev-insecure-secret-change-me"` in
  `apps/api/src/env.ts` — MUST be overridden via `JWT_SECRET` in production.
- **Default seeded admin credentials** (`admin@veritas.edu` / `ChangeMe123!`) —
  MUST be changed/overridden for any real deployment.
- **Not a git repo** — no history/rollback safety net.
- Content lives in two places during the Phase 1→2 transition (bundled seed in
  `content.ts`/`site.ts` AND the DB). Seed is the fallback; keep them coherent.

---

## Files To Review First

1. `README.md` — monorepo layout, phases, run instructions.
2. `apps/web/src/lib/cms.ts` — server-side content layer + API→seed fallback.
3. `apps/web/src/lib/content.ts` & `apps/web/src/lib/site.ts` — bundled seed data.
4. `apps/api/src/app.ts` — API wiring (middleware + route mounts).
5. `apps/api/src/routes/{auth,public,admin}.ts` — all endpoints.
6. `apps/api/src/lib/crud.ts` — the generic admin CRUD factory (auth-guarded).
7. `packages/db/prisma/schema.prisma` — the full data model.
8. `apps/web/src/lib/admin/resources.ts` — config that drives the admin UI.

---

## Handoff Instructions

Step-by-step for the next AI:

1. **Read** this file, then `TASKS.md`, then `ARCHITECTURE.md` (mandatory before
   any code change — see "Operating Rules" below).
2. **Install & run**: `npm install` at root, then `npm run dev` for the web app
   (works standalone). For the full CMS, follow `README.md` §3 (needs Postgres).
3. **Locate** the relevant file using `ARCHITECTURE.md`'s folder map.
4. **Make the change**, matching surrounding code style (TypeScript, functional
   React, Tailwind utility classes, shadcn-style primitives).
5. **After any major task**, update `AI_HANDOFF.md`, `TASKS.md`, and
   `CHANGELOG.md`. Record any decision in `DECISIONS.md`.
6. **Before ending a session**, do a complete handoff update (see below).

### Mandatory Operating Rules
- **Before code changes:** read `AI_HANDOFF.md`, `TASKS.md`, `ARCHITECTURE.md`.
- **After any major task:** update `AI_HANDOFF.md`, `TASKS.md`, `CHANGELOG.md`.
- **Before ending a session:** complete handoff — what was completed, what files
  changed, what remains, what should happen next, risks, bugs, recommendations.
- Never leave undocumented assumptions or unfinished work without recorded status.
