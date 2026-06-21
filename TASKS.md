# TASKS.md

> Every task is tracked here. Move tasks between sections as work progresses.
> Last updated: **2026-06-21**

---

## Completed

- [x] **Phase 1 — Public landing site** (`apps/web`): home + 10 marketing routes
  (about, academics, admissions, departments, placements, campus-life, events,
  contact, library, alumni), design system, dark/light theme, animations.
- [x] **Phase 2 — Admin CMS + API**:
  - [x] `packages/db` — Prisma schema, client export, seed script.
  - [x] `apps/api` — Express API: auth (JWT login + `/me`), public content
    aggregation, generic admin CRUD for all content models + settings.
  - [x] Security middleware: helmet, CORS allow-list, rate-limited auth, RBAC.
  - [x] `apps/web` admin UI: login, dashboard, config-driven resource list/edit,
    settings.
  - [x] ISR wiring with graceful fallback (`cms.ts`).
- [x] **Fix broken hero image** — dead Unsplash URL (404) replaced in
  `cms.ts` and `content.ts` (2026-06-21).
- [x] **Add "Designed & built by Syed Mukheeth" footer credit** with LinkedIn
  link (2026-06-21).
- [x] **AI-to-AI handoff doc system** — created the six root `.md` files
  (2026-06-21).
- [x] **Connected live Neon PostgreSQL** — env wired, schema pushed, seeded &
  verified end-to-end (2026-06-21).
- [x] **Phase 3 — Auth + RBAC** — `PortalAuthProvider`, working `/login`,
  protected role-aware `/zone` portal shell + dashboard, demo users seeded.
  Verified: API login per role, 403 for STUDENT on admin routes, lint+typecheck
  clean (2026-06-21).
- [x] **Seed image fix** — the dead Unsplash URL also lived in `seed.ts` and was
  overwriting the DB hero setting; fixed and re-seeded (2026-06-21).
- [x] **Phase 4 — Portal modules**: `Notice` model + `/api/portal` (role-filtered
  notices, courses, students roster) + admin CRUD for notices; portal pages for
  notices/courses/students (real) and empty states for attendance/results/
  placements. Verified end-to-end (2026-06-21).
- [x] **Phase 5 — Academics (attendance + results)**: `AttendanceRecord` + `Grade`
  models tied to `User`, seeded for the demo student; `/api/portal/attendance` +
  `/api/portal/results`; real `/zone/attendance` (overall % + shortage alerts)
  and `/zone/results` (semester SGPA + CGPA). Verified: 90.0% / CGPA 8.79
  (2026-06-21).
- [x] **Phase 6 — Admissions workflow**: `Application` model + `ApplicationStatus`;
  public rate-limited `POST /api/public/applications`; admin review CMS resource;
  `AdmissionForm` + `#apply` section on `/admissions`. Verified submit→review→
  status-update (2026-06-21).
- [x] **Toolchain fix**: `apps/api/tsconfig.json` `moduleResolution` "node" (+
  mismatched `ignoreDeprecations`) → `node16`, resolving `TS5103` (2026-06-21).
- [x] **Phase 7 — Placements module**: `PlacementDrive` model + admin CRUD + CMS
  resource + `GET /api/portal/placements`; real `/zone/placements` page (CTC,
  eligibility, deadline countdown, apply). Verified isOpen filtering (2026-06-21).
- [x] **Phase 8 — Digital library**: `LibraryResource` model + `LibraryType` enum
  + admin CRUD + CMS resource + public `GET /api/public/library`; `getLibrary()`
  server fetch w/ seed fallback; real `/library` catalog (search + type/subject
  filters). Verified 10 items SSR'd (2026-06-21).
- [x] **Phase 9 — Events module backend**: `getEvents()`/`getNews()` server layer
  + `splitEvents()`; `EventsListing` (upcoming/past + news feed); `/events` now
  live. Seeded past events. Verified 3 upcoming / 2 past SSR'd (2026-06-21).
- [x] **Phase 10 — Alumni network**: `Alumni` model + admin CRUD + CMS resource +
  public `GET /api/public/alumni`; `getAlumni()` server layer; real `/alumni`
  directory (search + batch/program filters). Verified 8 profiles SSR'd
  (2026-06-21).
- [x] **Phase 11 — Analytics dashboard**: `GET /api/admin/stats-overview` (counts
  + applications-by-status + users-by-role via groupBy); rebuilt `/admin`
  dashboard with analytics band + breakdowns; collapsed N count-requests into 1.
  Verified aggregates + 403/401 gating (2026-06-21).
- [x] **Phase 12 — AI assistant**: Google Gemini (`gemini-2.5-flash`) via REST
  with key-pool failover; `POST /api/public/assistant` grounded in live DB facts;
  floating `ChatWidget` on public pages. Verified live grounded replies
  (2026-06-21).

## In Progress

- [ ] _(none active)_ — next is **Phases 13–15 (hardening + ship)**: perf/polish,
  deployment (Vercel web + Render api + Neon), CI + tests. See AI_HANDOFF "Next
  Immediate Task" for the suggested order (start with git init + a CI workflow).

## Pending

**Immediate / hygiene**
- [ ] Visually verify hero image + footer credit at `http://localhost:3000`.
- [ ] **Audit remaining hard-coded Unsplash URLs** in `content.ts` for rot;
  consider migrating images to Cloudinary.
- [ ] **`git init`** + initial commit + `.gitignore` review (repo has no VCS).
- [ ] Add **automated tests** (none exist) — start with API route tests.
- [ ] Add a **CI pipeline** (lint + typecheck + build).

**Security hardening (before any non-admin exposure)**
- [ ] Move JWT off `localStorage` to httpOnly cookies (XSS hardening).
- [ ] Enforce a real `JWT_SECRET` in prod (remove/guard the dev fallback).
- [ ] Force admin password change on first login; remove default seed creds in prod.

**Roadmap — Phases 13–15 (not started)**
- [ ] Phase 13: performance/polish (Lighthouse pass, metadata/OG, a11y sweep).
- [ ] Phase 14: deployment — Vercel (web) + Render (api) + Neon (already live);
  set prod env vars (`JWT_SECRET`, `CORS_ORIGIN`, `NEXT_PUBLIC_API_URL`,
  `GEMINI_API_KEYS`); rotate the dev DB/Gemini credentials shared in chat.
- [ ] Phase 15: CI + tests (lint + typecheck + build workflow; API route tests).
- [ ] Cross-cutting hygiene: `git init` + initial commit (repo still unversioned).
- [ ] Notices/announcements.
- [ ] Admissions workflow (apply online, eligibility, scholarships, fees).
- [ ] Placements module (recruiters, stats, drives).
- [ ] Digital library.
- [ ] Events module backend.
- [ ] Alumni network.
- [ ] Analytics dashboard.
- [ ] AI assistant.
- [ ] Cloudinary media upload integration.
- [ ] Deployment: Vercel (web) + Render (api) + managed Postgres.

## Blocked

- [x] ~~**Full CMS end-to-end run** — blocked on a provisioned PostgreSQL~~
  **RESOLVED 2026-06-21:** live Neon DB connected; connection string is in the
  gitignored `.env` files (`packages/db/.env`, `apps/api/.env`).
- [ ] **Local `next start` prod preview of `/admin`** — blocked by a known
  Next 15 + Windows nested-layout 404 bug. Workaround: use `next dev`; unblocks
  automatically on a Vercel/Linux deploy.
