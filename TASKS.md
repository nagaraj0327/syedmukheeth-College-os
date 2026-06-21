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

## In Progress

- [ ] _(none active)_ — next AI should verify the image/footer fix visually,
  then pull from Pending.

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

**Roadmap — Phases 3–15 (not started)**
- [ ] Phase 3: full auth/RBAC for STUDENT/FACULTY/HOD/PLACEMENT_OFFICER roles.
- [ ] Student & faculty portals (replace `/login` and `/zone` stubs).
- [ ] Academics module (programs/curriculum backends).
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

- [ ] **Full CMS end-to-end run** — blocked on a provisioned PostgreSQL
  `DATABASE_URL` (local or Neon/Supabase/Render). Landing works without it.
- [ ] **Local `next start` prod preview of `/admin`** — blocked by a known
  Next 15 + Windows nested-layout 404 bug. Workaround: use `next dev`; unblocks
  automatically on a Vercel/Linux deploy.
