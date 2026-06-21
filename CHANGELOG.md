# CHANGELOG.md

> Every major modification is logged here. Newest first.
> Format: Date / Changes / Files Modified / Reason.

---

## 2026-06-21

### Phase 12 — AI assistant (Google Gemini, grounded in live data)
- **Changes:**
  - New Gemini client (`apps/api/src/lib/gemini.ts`) over the REST API — no SDK,
    rotates through a configurable **key pool** on 429/403 to ride out free-tier
    limits; throws `AssistantDisabledError` / reports `assistantEnabled()` when no
    keys are set.
  - Env: `GEMINI_API_KEYS` (comma-separated pool) + `GEMINI_MODEL` (`env.ts`,
    `.env`, `.env.example`).
  - `POST /api/public/assistant` (rate-limited 40/15min) — builds a system prompt
    grounded in **live DB facts** (programs, stats, open drives, recent notices,
    contact) and returns the model reply. Returns 503 when unconfigured.
  - Floating `ChatWidget` (client) mounted in the public chrome (not on
    `/admin` or `/zone`): launcher, message bubbles, suggestions, history.
- **Verification:** live replies correctly grounded — listed the 5 programs +
  94.3% placement rate, and (with history) the open drives + the TCS/Infosys
  notice; empty message → 422; widget present on `/`, absent on `/admin`;
  API+web typecheck + lint clean.
- **Model note:** the provided keys have `limit: 0` (no free-tier quota) for
  `gemini-2.0-flash`/`-lite`; `gemini-2.5-flash` (and 2.5-flash-lite /
  flash-latest) work — default set to **`gemini-2.5-flash`**.
- **Files Modified:** `apps/api/src/env.ts`, `apps/api/src/lib/gemini.ts` (new),
  `apps/api/src/schemas.ts`, `apps/api/src/routes/public.ts`,
  `apps/api/.env(.example)`, `apps/web/src/components/assistant/chat-widget.tsx`
  (new), `apps/web/src/components/layout/layout-chrome.tsx`.
- **Reason:** Phase 12 — a grounded AI assistant for prospective students.
- **Security:** Gemini keys live only in the gitignored `apps/api/.env`; they were
  shared in plaintext, so they should be restricted/rotated in Google Cloud.

### Phase 11 — Analytics dashboard (admin overview)
- **Changes:**
  - New `GET /api/admin/stats-overview` (ADMIN-gated) — one request returning
    per-resource counts (keyed to admin resource keys), `applicationsByStatus`
    and `usersByRole` (Prisma `groupBy`), `totalUsers`, and `openDrives`.
  - Rebuilt the `/admin` dashboard: a headline analytics band (applications,
    portal users, open drives, library items), an "Applications by status"
    breakdown and a "Users by role" breakdown, plus the content-resource grid.
  - Collapsed the dashboard's previous **N-per-resource count requests into a
    single overview call**.
- **Verification:** endpoint returns correct aggregates (5 users across all 5
  roles, 5 open drives, applications-by-status, alumni 8 / library 10 / notices
  6); STUDENT → 403, no-token → 401; `/admin` serves 200; API+web typecheck +
  lint clean.
- **Files Modified:** `apps/api/src/routes/admin.ts`,
  `apps/web/src/app/admin/page.tsx`.
- **Reason:** Phase 11 — give admins a real at-a-glance analytics overview and
  cut the dashboard's request fan-out.

### Phase 10 — Alumni network (directory + admin CRUD)
- **Changes:**
  - New `Alumni` model (name, batchYear, program, company, role, location,
    photoUrl?, linkedinUrl?, quote, featured, order), pushed to Neon and seeded
    with an 8-profile directory.
  - Admin CRUD at `/api/admin/alumni` + registered `alumni` as a CMS resource.
    Public read `GET /api/public/alumni`.
  - New `getAlumni()` server layer (`lib/alumni.ts`, ISR + seed fallback) and a
    client `AlumniDirectory` (search + batch/program filter chips, profile cards
    with photo/quote/LinkedIn).
  - Replaced the `/alumni` "directory coming soon" placeholder with the real
    directory (kept the Testimonials section above it).
- **Verification:** `/api/public/alumni` → 8 profiles / 6 batches / 3 featured;
  `/alumni` SSRs the live directory (DB-only "Karan Singh" present, proving live
  data not fallback); `/admin/alumni` serves 200; API+web typecheck + lint clean.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/schemas.ts`,
  `apps/api/src/routes/admin.ts`, `apps/api/src/routes/public.ts`,
  `apps/web/src/lib/admin/resources.ts`, `apps/web/src/lib/alumni.ts` (new),
  `apps/web/src/components/sections/alumni-directory.tsx` (new),
  `apps/web/src/app/alumni/page.tsx`.
- **Reason:** Phase 10 — turn the alumni placeholder into a real, searchable,
  CMS-managed directory.

### Phase 9 — Events module backend (live `/events` + news feed)
- **Changes:**
  - New `getEvents()` / `getNews()` server data layer (`lib/events.ts`) — ISR
    fetch from the existing `/api/public/events` & `/news` with seed fallback,
    plus a `splitEvents()` helper (upcoming vs. past by `startsAt`).
  - New server-rendered `EventsListing` component: upcoming events (prominent
    cards w/ date block, time, location, description), past events (compact
    recap list), and the news feed under the `#news` anchor.
  - Wired `/events` to live data (was fully static).
  - Seeded 2 past events (Convocation, Spring Research Symposium) + descriptions
    so the upcoming/past split shows real data.
- **Verification:** `/api/public/events` → 5 total (3 upcoming, 2 past relative
  to 2026-06-21), `/news` → 3; `/events` SSRs all three sections (past
  "Convocation" present in HTML); web typecheck + lint clean.
- **Files Modified:** `packages/db/prisma/seed.ts`,
  `apps/web/src/lib/events.ts` (new),
  `apps/web/src/components/sections/events-listing.tsx` (new),
  `apps/web/src/app/events/page.tsx`.
- **Reason:** Phase 9 — turn the static Events & News page into a live,
  CMS-driven listing. (No schema change: `Event`/`News` + endpoints existed from
  Phase 2.)

### Phase 8 — Digital library (public catalog + admin CRUD)
- **Changes:**
  - New `LibraryResource` model + `LibraryType` enum (BOOK/EBOOK/JOURNAL/PAPER/
    NOTES), pushed to Neon and seeded with a 10-item catalog.
  - Admin CRUD at `/api/admin/library-resources` + registered `library-resources`
    as a CMS resource. Public read `GET /api/public/library`.
  - New `getLibrary()` server data layer (`lib/library.ts`) — ISR fetch + bundled
    seed fallback, mirroring `cms.ts` so the page never breaks.
  - Replaced the `/library` "coming soon" placeholder with a real,
    server-rendered catalog + a client `LibraryCatalog` (search by title/author,
    filter by type and subject, availability badges, open links).
- **Verification:** public endpoint returns 10 items across all 5 types / 5
  subjects; `/library` SSRs the catalog (seeded title + filter chips present in
  HTML); `/admin/library-resources` serves 200; API+web typecheck + lint clean.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/schemas.ts`,
  `apps/api/src/routes/admin.ts`, `apps/api/src/routes/public.ts`,
  `apps/web/src/lib/admin/resources.ts`, `apps/web/src/lib/library.ts` (new),
  `apps/web/src/components/sections/library-catalog.tsx` (new),
  `apps/web/src/app/library/page.tsx`.
- **Reason:** Phase 8 — turn the placeholder library page into a real, browsable,
  CMS-managed catalog.

### Phase 7 — Placements module (drives in portal + admin CRUD)
- **Changes:**
  - New `PlacementDrive` model (company, role, ctcLabel, location, eligibility,
    minCgpa, description, logoUrl?, applyUrl?, deadline?, isOpen, order), pushed
    to Neon and seeded with 5 demo drives.
  - Admin CRUD at `/api/admin/placement-drives` (factory) + registered
    `placement-drives` as a CMS resource.
  - Portal read `GET /api/portal/placements` (open drives only, any signed-in
    role).
  - Replaced the `/zone/placements` empty state with a real drive list — cards
    showing CTC, location, min-CGPA, eligibility, a deadline countdown
    (urgent <5 days), and an Apply button.
- **Verification:** student sees 5 open drives; admin toggling `isOpen` correctly
  changes the portal count (5→4→5); no-token → 401; API+web typecheck + lint
  clean; `/zone/placements` and `/admin/placement-drives` serve 200.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/schemas.ts`,
  `apps/api/src/routes/admin.ts`, `apps/api/src/routes/portal.ts`,
  `apps/web/src/lib/admin/resources.ts`,
  `apps/web/src/app/zone/placements/page.tsx`.
- **Reason:** Phase 7 — surface campus recruitment drives to students and let the
  placement cell / admins manage them.

### Phase 6 — Admissions workflow (public apply → admin review queue)
- **Changes:**
  - New `Application` model + `ApplicationStatus` enum (NEW/REVIEWING/ACCEPTED/
    REJECTED), pushed to Neon and seeded with 3 demo applications.
  - Public **`POST /api/public/applications`** (no auth, zod-validated,
    rate-limited to 10/hour/IP) — returns only `{ id, status }`.
  - Admin review CRUD at `/api/admin/applications` (factory) + registered
    `applications` as an admin CMS resource (list + status editing).
  - New `AdmissionForm` component and an `#apply` section on `/admissions`; the
    "Start your application" button now scrolls to the form (was linking to
    `/login`).
- **Verification:** public submit → 201 (NEW); invalid input → 422; admin list
  shows all newest-first; status update → ACCEPTED; unauthenticated admin → 401;
  API+web typecheck + lint clean; `/admissions`, `/admin`, `/admin/applications`
  serve 200.
- **Also fixed (toolchain):** `apps/api/tsconfig.json` used a deprecated
  `moduleResolution: "node"` with an `ignoreDeprecations` value that the
  installed TypeScript (5.9.3) and the IDE's TS server disagreed on (`"5.0"` vs
  `"6.0"` → `TS5103`). Switched to `module`/`moduleResolution: "node16"` and
  dropped `ignoreDeprecations` entirely — no deprecation under either TS version.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/schemas.ts`,
  `apps/api/src/routes/public.ts`, `apps/api/src/routes/admin.ts`,
  `apps/api/tsconfig.json`, `apps/web/src/lib/admin/resources.ts`,
  `apps/web/src/components/sections/admission-form.tsx` (new),
  `apps/web/src/app/admissions/page.tsx`.
- **Reason:** Phase 6 — capture prospective-student applications from the public
  site and let admins triage them.

### Phase 5 — Academics: attendance + results (real, computed)
- **Changes:**
  - New Prisma models **`AttendanceRecord`** (student, subject, semester,
    conducted, attended) and **`Grade`** (student, subject, semester, credits,
    grade, points), both tied to `User` (`onDelete: Cascade`, unique per
    student+semester+subject). Pushed to Neon.
  - Seeded real academic data for `student@veritas.edu`: 6 current-semester
    attendance rows + 16 graded subjects across semesters 1–4.
  - New portal endpoints (scoped to the signed-in student): `GET
    /api/portal/attendance`, `GET /api/portal/results`.
  - Replaced the `/zone/attendance` and `/zone/results` empty states with real,
    DB-backed pages — overall attendance % + shortage alerts (<75%), and
    semester-wise SGPA + credit-weighted **CGPA**, all computed client-side.
- **Verification:** computed values confirmed against the API — attendance
  **90.0%** (0 shortages), **CGPA 8.79** over 56 credits / sems 1–4; faculty get
  an empty 200 (own records), no-token → 401; API+web typecheck clean, lint
  clean, all portal routes serve 200.
- **Also fixed:** the `packages/db` build EPERM (Windows file lock from a running
  dev server holding the Prisma engine DLL) — not a code defect; resolved by
  stopping dev servers before `prisma generate`. Confirmed all workspaces
  (db build/typecheck, api typecheck, web typecheck/lint) are error-free.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/routes/portal.ts`,
  `apps/web/src/app/zone/attendance/page.tsx`,
  `apps/web/src/app/zone/results/page.tsx`.
- **Reason:** Phase 5 — turn the two remaining portal empty states into real,
  data-driven academic modules.

### Phase 4 — Student/faculty portal modules (Notices full-stack + portal pages)
- **Changes:**
  - New **`Notice`** Prisma model + `NoticeAudience` enum (ALL/STUDENT/FACULTY),
    pushed to Neon and seeded with 6 role-targeted demo notices.
  - New authenticated **`/api/portal`** route (any signed-in role): `GET /notices`
    (filtered by the user's role — students see ALL+STUDENT, faculty/HOD see
    ALL+FACULTY, admin/placement see all; pinned first), `GET /courses` (published
    courses + department), `GET /students` (roster; FACULTY/HOD/ADMIN only).
  - Notices wired into **admin CMS** (full CRUD via the existing factory + a
    resource entry, so admins manage them at `/admin`).
  - Built portal pages: **`/zone/notices`** and **`/zone/courses`** and
    **`/zone/students`** (real, DB-backed); polished "coming soon" empty states
    for **`/zone/attendance`**, **`/zone/results`**, **`/zone/placements`** (so
    every sidebar link works — no 404s).
  - Reusable portal UI helpers (`usePortalData` hook, `PortalPageHeader`,
    `PortalLoading/Error/EmptyState`).
- **Verification:** API+web typecheck clean, lint clean; role filtering verified
  (STUDENT vs FACULTY notice sets correct, pinned-first); `/portal/students`
  → 200 faculty / 403 student / 401 no-token; all 10 web routes serve 200 with
  no compile errors.
- **Files Modified:** `packages/db/prisma/schema.prisma`,
  `packages/db/prisma/seed.ts`, `apps/api/src/schemas.ts`,
  `apps/api/src/routes/admin.ts`, `apps/api/src/routes/portal.ts` (new),
  `apps/api/src/app.ts`, `apps/web/src/lib/admin/resources.ts`,
  `apps/web/src/components/portal/use-portal-data.ts` (new),
  `apps/web/src/components/portal/portal-ui.tsx` (new),
  `apps/web/src/app/zone/{notices,courses,students,attendance,results,placements}/page.tsx` (new).
- **Reason:** Phase 4 — give the portal real, role-aware modules on top of the
  Phase 3 auth foundation.

### Phase 3 — Real authentication + RBAC for the student/faculty portal
- **Changes:**
  - Connected the project to a live **Neon PostgreSQL** database; pushed the
    Prisma schema and seeded content + users (verified end-to-end).
  - Added **demo portal users** (STUDENT, FACULTY, HOD, PLACEMENT_OFFICER; all
    password `Portal123!`) to the seed so the portal is testable.
  - Fixed the **dead hero/gallery image in the seed** (it was overwriting the DB
    `hero` setting on each seed, so the broken image would reappear on the live
    site). Re-seeded; DB now serves the working URL.
  - Built `PortalAuthProvider` (JWT session, accepts any authenticated role),
    wired it into the root layout.
  - Replaced the UI-only `/login` with a working login that authenticates against
    the API and redirects to `/zone`.
  - Turned the `/zone` stub into a **protected, role-aware portal**: a `PortalShell`
    (role-filtered sidebar + topbar + logout) and a role-specific dashboard.
  - Excluded `/zone` from the marketing chrome (it has its own shell).
- **Verification:** API login works for all roles; wrong password rejected;
  STUDENT token gets **403** on `/api/admin/*`; web typecheck + lint clean; `/`,
  `/login`, `/zone` all serve HTTP 200 with no compile errors.
- **Files Modified:** `packages/db/prisma/seed.ts`,
  `apps/web/src/components/portal/auth-provider.tsx` (new),
  `apps/web/src/components/portal/portal-shell.tsx` (new),
  `apps/web/src/app/layout.tsx`, `apps/web/src/app/login/page.tsx`,
  `apps/web/src/app/zone/layout.tsx`, `apps/web/src/app/zone/page.tsx`,
  `apps/web/src/components/layout/layout-chrome.tsx`, env files (`.env`,
  `.env.local`, gitignored).
- **Reason:** Phase 3 of the 15-phase plan — give the portal real auth and
  role-based access on top of a live database.

### Established AI-to-AI handoff documentation system
- **Changes:** Created six root documentation files defining project state,
  context, architecture, tasks, decisions, and this changelog, plus the
  mandatory read/update operating protocol.
- **Files Modified:** `AI_HANDOFF.md`, `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`,
  `TASKS.md`, `DECISIONS.md`, `CHANGELOG.md` (all new).
- **Reason:** Ensure project continuity — any new AI can become productive within
  5 minutes and no work is left with undocumented status.

### Added "Designed & built by Syed Mukheeth" footer credit
- **Changes:** Added a LinkedIn-linked author credit
  (`https://www.linkedin.com/in/syedmukheeth/`) beneath the copyright line in the
  shared site footer, with a Linkedin icon and hover styling.
- **Files Modified:** `apps/web/src/components/layout/site-footer.tsx`.
- **Reason:** User requested professional authorship attribution.

### Fixed broken hero/gallery image (dead Unsplash URL)
- **Changes:** Replaced Unsplash `photo-1523050854058-8df90110c9f1` (returning
  HTTP 404, shown as a broken-image icon on the homepage) with verified-working
  `photo-1627556704302-624286467c65`. The dead ID was used in two places.
- **Files Modified:** `apps/web/src/lib/cms.ts` (hero `imageUrl`),
  `apps/web/src/lib/content.ts` (gallery `src`).
- **Reason:** Broken hero image on the landing page; fix restores the visual.

---

## Pre-history (before this changelog existed)

- **Phase 2 — Admin CMS + API.** Express + Prisma REST API (`apps/api`),
  PostgreSQL schema + seed (`packages/db`), JWT admin auth + RBAC, config-driven
  admin UI (`apps/web/src/app/admin`), and ISR-wired landing with seed fallback.
- **Phase 1 — Public landing site.** Premium Next.js 15 marketing site
  (`apps/web`): home + 10 marketing routes, design system, theme, animations.
