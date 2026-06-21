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
- **Live database connected** — Neon PostgreSQL. Schema pushed, seeded, verified.
  Connection string lives in gitignored `.env` files (`packages/db/.env`,
  `apps/api/.env`); web env in `apps/web/.env.local`.
- **Phase 3 — Auth + RBAC for the portal**:
  - `PortalAuthProvider` (JWT session, any role) wired into the root layout.
  - Working `/login` (authenticates against the API, redirects to `/zone`).
  - Protected, role-aware `/zone` portal: `PortalShell` (role-filtered sidebar +
    topbar + logout) and a per-role dashboard.
  - Demo users seeded: `student@/faculty@/hod@/placement@veritas.edu`, password
    `Portal123!`. Admin: `admin@veritas.edu` / `ChangeMe123!`.
  - Verified: per-role login, wrong-password rejected, STUDENT→403 on admin
    routes, typecheck + lint clean, all routes 200.
- **Phase 4 — Portal modules**:
  - New `Notice` model (+ `NoticeAudience` enum) and authenticated `/api/portal`
    route: role-filtered notices, courses (+department), and a students roster
    (FACULTY/HOD/ADMIN only). Notices also manageable in the admin CMS.
  - Portal pages: `/zone/notices`, `/zone/courses`, `/zone/students` are real and
    DB-backed; `/zone/attendance`, `/zone/results`, `/zone/placements` are
    polished empty states (every sidebar link works — no 404s).
  - Verified: role filtering correct, `/portal/students` 200/403/401 by
    role/auth, typecheck + lint clean, all routes 200.
- **Phase 5 — Academics (attendance + results)**:
  - New `AttendanceRecord` and `Grade` models tied to `User`; seeded real data
    for the demo student (6 attendance rows, 16 grades across sems 1–4).
  - `/api/portal/attendance` and `/api/portal/results` (scoped to the signed-in
    student). `/zone/attendance` shows overall % + shortage alerts; `/zone/results`
    shows per-semester SGPA + credit-weighted CGPA (computed client-side).
  - Verified against the API: attendance 90.0%, CGPA 8.79; typecheck + lint clean.
- **Phase 6 — Admissions workflow**:
  - New `Application` model + `ApplicationStatus` enum; public rate-limited
    `POST /api/public/applications` (zod-validated); admin review CRUD at
    `/api/admin/applications` + a CMS resource.
  - `AdmissionForm` component + `#apply` section on `/admissions` (the CTA now
    scrolls to the form).
  - Verified: submit→201, invalid→422, admin list/status-update, 401 unauth.
- **Phase 7 — Placements module**:
  - New `PlacementDrive` model; admin CRUD + CMS resource; portal read
    `GET /api/portal/placements` (open drives only).
  - Real `/zone/placements` page: CTC, location, min-CGPA, eligibility, deadline
    countdown, apply link.
  - Verified: 5 open drives; admin `isOpen` toggle changes portal count; 401 unauth.
- **Phase 8 — Digital library**:
  - New `LibraryResource` model + `LibraryType` enum; admin CRUD + CMS resource;
    public read `GET /api/public/library`.
  - `getLibrary()` server data layer (`lib/library.ts`, ISR + seed fallback like
    `cms.ts`); `/library` is now a real catalog with search + type/subject filters.
  - Verified: 10 items across all types SSR'd; admin route serves; lint/typecheck clean.
- **Phase 9 — Events module backend**:
  - `getEvents()`/`getNews()` server layer (`lib/events.ts`, ISR + seed fallback)
    + `splitEvents()`; `EventsListing` component (upcoming/past + news feed).
  - `/events` is now live (was static); seeded past events for the split.
  - Verified: 3 upcoming / 2 past SSR'd; all 3 sections render; lint/typecheck clean.
- **Phase 10 — Alumni network**:
  - New `Alumni` model; admin CRUD + CMS resource; public `GET /api/public/alumni`.
  - `getAlumni()` server layer (`lib/alumni.ts`) + client `AlumniDirectory`
    (search + batch/program filters); `/alumni` is now a real directory.
  - Verified: 8 profiles / 6 batches SSR'd (live data, not fallback); lint/typecheck clean.
- **Phase 11 — Analytics dashboard**:
  - `GET /api/admin/stats-overview` (ADMIN-gated): per-resource counts +
    `applicationsByStatus` + `usersByRole` (groupBy) + totalUsers + openDrives.
  - Rebuilt `/admin` dashboard with an analytics band + breakdowns; one request
    replaces the old per-resource fan-out.
  - Verified: aggregates correct; STUDENT 403 / no-token 401; lint/typecheck clean.
- **Phase 12 — AI assistant (Google Gemini)**:
  - `lib/gemini.ts` (REST, no SDK) with key-pool failover; `POST /api/public/
    assistant` (rate-limited) grounded in live DB facts; floating `ChatWidget` on
    public pages. Degrades to 503 when no keys configured.
  - Keys in gitignored `apps/api/.env` (`GEMINI_API_KEYS`); model `gemini-2.5-flash`
    (the 2.0 models have `limit: 0` free-tier quota on these keys).
  - Verified: grounded live replies (programs, 94.3% placement, open drives,
    notices); 422 on empty; widget on `/` not `/admin`; lint/typecheck clean.

**Partially completed**
- **Portal modules**: all sidebar modules (notices, courses, students,
  attendance, results, placements) are now live and DB-backed.

**Not started**
- Phases 13–15: perf/polish, deployment (Vercel + Render + Neon), CI/tests.
- Cross-cutting: `git init` (repo still unversioned); rotate dev DB + Gemini
  credentials shared in chat before any public deploy.
- Automated tests (none exist anywhere in the repo).
- CI/CD pipeline.
- Cloudinary image upload integration (planned; not wired).

---

## Current Task

**Phase 12 (AI assistant) — DONE this session.** Built a Google Gemini client
(`lib/gemini.ts`, REST + key-pool failover), a grounded `POST /api/public/
assistant` endpoint, and a floating `ChatWidget` on public pages. Verified live
grounded replies. (Phases 3–11 and the Neon connection were done earlier in the
session.) **All 12 feature phases are now complete** — only hardening/ship remain.

---

## Next Immediate Task

**Phases 13–15 — hardening & ship.** Suggested order:
1. **`git init`** + a `.gitignore` check + initial commit — the repo is still
   unversioned, so there's no rollback safety net (do this first).
2. **CI** — a GitHub Actions workflow running `npm run lint` + per-workspace
   typecheck + `npm run build` on push/PR.
3. **Tests** — start with API route tests (auth, an admin CRUD, the public
   applications submit, the assistant's no-key 503 path).
4. **Perf/polish** — Lighthouse pass, OG images/metadata, a11y sweep.
5. **Deploy** — Vercel (web) + Render (api) + Neon (already live). Set prod env
   vars and **rotate the dev DB + Gemini credentials** that were shared in chat.

**Patterns to reuse:** existing lint/typecheck scripts (`npm run lint`,
`tsc --noEmit` per workspace); `README.md` deploy notes; `apps/*/.env.example`
for the prod env var list.

**To run locally:** `npm run dev:api` (port 4000) and `npm run dev:web` (port
3000) in two terminals. The `.env` files are already populated (gitignored).
**Demo logins:** `student@/faculty@/hod@/placement@veritas.edu` (pw `Portal123!`),
admin `admin@veritas.edu` / `ChangeMe123!`.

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
