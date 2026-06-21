# ARCHITECTURE.md

> System, backend, frontend, DB, API, auth, and deployment architecture.
> Update this whenever the architecture changes.
> Last updated: **2026-06-21**

---

## Folder Structure

```
e:\CollegeOs\
├─ apps/
│  ├─ web/                      # Next.js 15 frontend (App Router)
│  │  ├─ src/
│  │  │  ├─ app/                # routes (one folder per page)
│  │  │  │  ├─ page.tsx         # home (landing)
│  │  │  │  ├─ layout.tsx       # root layout (theme, chrome)
│  │  │  │  ├─ not-found.tsx
│  │  │  │  ├─ about/ academics/ admissions/ departments/
│  │  │  │  ├─ placements/ campus-life/ events/ contact/
│  │  │  │  ├─ library/ alumni/
│  │  │  │  ├─ login/           # public portal login (STUB)
│  │  │  │  ├─ zone/            # student/faculty portal (STUB)
│  │  │  │  └─ admin/           # CMS: login, dashboard,
│  │  │  │     ├─ page.tsx, login/, settings/
│  │  │  │     └─ [resource]/   # generic list + [id]/ edit
│  │  │  ├─ components/
│  │  │  │  ├─ ui/              # shadcn-style primitives (button, card…)
│  │  │  │  ├─ layout/          # site-header, site-footer, logo, chrome
│  │  │  │  ├─ sections/        # hero, programs, gallery, testimonials…
│  │  │  │  ├─ motion/          # reveal animation wrapper
│  │  │  │  └─ admin/           # admin-frame, sidebar, forms, auth-provider
│  │  │  └─ lib/
│  │  │     ├─ site.ts          # static site config + nav
│  │  │     ├─ content.ts       # bundled seed content (fallback)
│  │  │     ├─ cms.ts           # server content layer (API + fallback)
│  │  │     ├─ api-client.ts    # browser API client (JWT in localStorage)
│  │  │     ├─ admin/resources.ts # config that drives the admin UI
│  │  │     ├─ icons.ts, utils.ts
│  │  ├─ next.config.ts         # image remote patterns, experimental opts
│  │  └─ .env.example
│  └─ api/                      # Express + Prisma REST API
│     ├─ src/
│     │  ├─ server.ts           # entrypoint (listen)
│     │  ├─ app.ts              # express app (middleware + routes)
│     │  ├─ env.ts              # env parsing/validation
│     │  ├─ schemas.ts          # zod create/update schemas per model
│     │  ├─ routes/             # auth.ts, public.ts, portal.ts, admin.ts
│     │  ├─ middleware/         # auth.ts (requireAuth/requireRole), error.ts
│     │  └─ lib/                # crud.ts (generic CRUD factory), http.ts,
│     │                         #   jwt.ts, slug.ts
│     └─ .env.example
├─ packages/
│  └─ db/                       # @collegeos/db
│     ├─ prisma/schema.prisma   # PostgreSQL schema
│     ├─ prisma/seed.ts         # demo content + admin user
│     ├─ src/index.ts           # exports the Prisma client singleton
│     └─ .env.example
├─ package.json                 # workspaces root + scripts
└─ README.md
```

## System Architecture

Three-tier within a monorepo:

```
Browser ──> Next.js (apps/web) ──HTTP──> Express API (apps/api) ──> Prisma ──> PostgreSQL
              │                                                          ▲
              └─ falls back to bundled seed (content.ts/site.ts) ────────┘  (when API down)
```

- **Public pages** are server-rendered with ISR. `cms.ts` fetches
  `GET /api/public/content`; on any failure it returns bundled seed so the site
  never breaks. Revalidation window: `CONTENT_REVALIDATE_SECONDS` (default 60s).
- **Admin UI** is a client app talking directly to `/api/admin/*` with a JWT
  bearer token kept in `localStorage`.

## Backend Architecture (`apps/api`)

- `server.ts` boots `createApp()` and listens on `env.port` (default 4000).
- `app.ts` middleware order: `helmet` → `cors` (allow-list) → `express.json`
  (1MB) → `morgan` (dev) → routes → `notFoundHandler` → `errorHandler`.
- Routes mounted: `/api/auth` (rate-limited), `/api/public`, `/api/portal`
  (any signed-in role; role-filtered reads — notices, courses, students roster,
  open placement drives, plus the signed-in student's attendance + results),
  `/api/admin` (ADMIN-only CRUD).
- **Generic CRUD factory** (`lib/crud.ts`): given a Prisma delegate + zod
  create/update schemas + orderBy + optional transform, produces a router with
  list/read/create/update/delete, guarded by `requireAuth` + `requireRole("ADMIN")`.
  `admin.ts` instantiates one per content model and adds a bespoke `settings`
  (upsert-by-key) router.
- Validation is zod (`schemas.ts`); slugs derived via `lib/slug.ts` `withSlug()`.
- Errors flow through `lib/http.ts` (`HttpError`, `asyncHandler`, `notFound`).

## Frontend Architecture (`apps/web`)

- Next.js App Router, React 19 Server + Client Components.
- `lib/cms.ts` (server) is the content boundary; pages import typed content from
  it. Types are shared between seed (`content.ts`) and API shapes (`cms.ts`).
- Admin is config-driven: `lib/admin/resources.ts` declares each resource's
  fields; `app/admin/[resource]/` renders list + form generically via
  `components/admin/resource-form.tsx`.
- Styling: Tailwind v4 (CSS-first), `oklch` color tokens with light/dark,
  shadcn-style primitives in `components/ui`, Framer Motion for reveals.
- Theming via `next-themes` (`theme-provider.tsx`, `theme-toggle.tsx`).

## Database Schema

PostgreSQL via Prisma. Key models (see `packages/db/prisma/schema.prisma`):

- **User**: `id, email(unique), name, passwordHash, role(Role), isActive,
  lastLoginAt, timestamps`. `Role` = STUDENT|FACULTY|HOD|PLACEMENT_OFFICER|ADMIN.
- **Setting**: `key(unique), value(Json)` — singleton/structured config.
- **Stat**: `label, value, prefix, suffix, decimals, group(StatGroup), order`.
- **Banner**: `title, subtitle?, imageUrl, ctaLabel?, ctaHref?, isActive, order`.
- **News**: `title, slug(unique), excerpt, body, category, coverImage?,
  isPublished, publishedAt`.
- **Event**: `title, slug(unique), description, category, location, startsAt,
  endsAt?, coverImage?, isPublished`.
- **Notice**: `title, body, category, audience(NoticeAudience:
  ALL|STUDENT|FACULTY), pinned, isPublished, publishedAt`. Portal-facing
  announcements, filtered by the signed-in user's role.
- **Department**: `name, slug(unique), description, icon, hodName?, order`;
  has many Course, Faculty.
- **Course**: `title, slug(unique), level, durationLabel, description, seats,
  icon, isPublished, order, departmentId?` (→ Department, SetNull).
- **Faculty**: `name, designation, email?, photoUrl?, bio, order, departmentId?`.
- **AttendanceRecord**: `studentId→User, subject, semester, conducted, attended`
  (unique per student+semester+subject). Percentage derived.
- **Grade**: `studentId→User, subject, semester, credits, grade, points`
  (unique per student+semester+subject). SGPA/CGPA derived from credit-weighted
  points.
- **Recruiter**: `name, logoUrl?, order`.
- **PlacementDrive**: `company, role, ctcLabel, location, eligibility, minCgpa,
  description, logoUrl?, applyUrl?, deadline?, isOpen, order`. Shown to students
  in the portal (open drives); managed in the CMS.
- **Testimonial**: `quote, name, role, avatarUrl?, isPublished, order`.
- **GalleryImage**: `src, alt, span?("tall"|"wide"), order`.
- **Application**: `name, email, phone, program, message, status(ApplicationStatus:
  NEW|REVIEWING|ACCEPTED|REJECTED)`. Submitted from `/admissions`, triaged in CMS.
- **LibraryResource**: `title, author, type(LibraryType: BOOK|EBOOK|JOURNAL|PAPER|
  NOTES), subject, year?, url?, available, order`. Public catalog on `/library`.
- **Alumni**: `name, batchYear, program, company, role, location, photoUrl?,
  linkedinUrl?, quote, featured, order`. Public directory on `/alumni`.

Indexes on publish/order/group fields for list query performance.

## API Design

- REST, JSON, `{ data }` envelope on success; `{ error, details? }` on failure.
- Public reads return only published/active records (`/content`, `/news`,
  `/events`, `/library`, `/alumni`). `POST /api/public/applications` accepts
  anonymous admission submissions (zod-validated, rate-limited 10/hr/IP).
  `POST /api/public/assistant` (rate-limited 40/15min) proxies Google Gemini
  (`lib/gemini.ts`, key-pool failover) with a system prompt grounded in live DB
  facts; degrades to 503 when no `GEMINI_API_KEYS` are set.
- Admin writes: `POST /` (201), `PUT /:id`, `DELETE /:id` (204), all ADMIN-gated.
- `GET /api/admin/stats-overview` (ADMIN): aggregate dashboard counts +
  applications-by-status + users-by-role (one request for the analytics view).
- See `PROJECT_CONTEXT.md` → APIs for the full endpoint list.

## Authentication Flow

```
POST /api/auth/login {email,password}
   └─ prisma.user.findUnique → check isActive → bcrypt.compare
        └─ signToken({sub,email,role}) (HS256, expires JWT_EXPIRES_IN=1d)
             └─ client stores token in localStorage (collegeos_token)
                  └─ subsequent requests send Authorization: Bearer <token>
                       └─ requireAuth verifies → req.user; requireRole gates ADMIN
```
Currently only the ADMIN role is exercised end-to-end. Other roles are modeled
but their portals/flows are not built (Phase 3+).

## Deployment Flow

- **Web → Vercel** (target): `npm run build` (workspace `apps/web`). Set
  `NEXT_PUBLIC_API_URL` and `CONTENT_REVALIDATE_SECONDS`.
- **API → Render** (target): runs `tsx src/server.ts`. Set `DATABASE_URL`,
  `JWT_SECRET` (MUST override), `CORS_ORIGIN`, `PORT`, `JWT_EXPIRES_IN`.
- **DB**: provision PostgreSQL, then `db:generate` → `db:push`/`db:migrate` →
  `db:seed` (override `ADMIN_EMAIL`/`ADMIN_PASSWORD`).
- Not yet deployed; no CI/CD; repo not under git. See `TASKS.md` → Pending.
