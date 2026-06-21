# PROJECT_CONTEXT.md

> Product & technical context. Keep updated throughout development.
> Last updated: **2026-06-21**

---

## Vision

A reusable, SaaS-style "operating system" for colleges and universities —
premium, mobile-first, enterprise-grade — that an institution can brand,
populate, and deploy to run its entire public web presence and, over time, its
internal academic operations (portals, academics, admissions, placements,
library, events, alumni, analytics, AI assistance).

Quality bar: Linear / Stripe / Apple-grade. Design-critique-first workflow.
Target Lighthouse 95+ across the board.

## Problem Statement

College/university websites and internal tooling are typically dated, fragmented
across vendors, hard to update without a developer, and poor on mobile. CollegeOS
collapses this into one cohesive, modern, self-serviceable platform: a beautiful
public site editable by non-technical staff, plus an extensible portal/back-office
layer.

## Users

- **Prospective students & parents** — public marketing site (programs,
  admissions, placements, campus life).
- **Current students** — student portal (planned, Phase 3+; `/zone` stub today).
- **Faculty / HOD / Placement Officer** — role-specific portals (planned). RBAC
  roles already modeled in the DB.
- **Admins / content managers** — admin CMS at `/admin` (live, Phase 2) to edit
  news, events, departments, courses, faculty, stats, recruiters, testimonials,
  gallery, banners, and settings.

## Features

**Live**
- Public landing + marketing pages (11 routes).
- Light/dark theme, animations (Framer Motion), responsive design system.
- Admin CMS: JWT login, dashboard, config-driven CRUD for all content models,
  key/value settings.
- ISR-backed content with graceful fallback to bundled seed (site never breaks).

**Planned (Phases 3–15)**
- Real auth/RBAC for student/faculty/HOD/placement roles.
- Student & faculty portals; academics module; notices; admissions workflow;
  placements module; digital library; events backend; alumni network;
  analytics dashboard; AI assistant.
- Cloudinary media uploads.

## Tech Stack

- **Frontend:** Next.js 15.3.9 (App Router), React 19, TypeScript 5.7,
  Tailwind CSS v4, shadcn-style Radix primitives, Framer Motion 11,
  `lucide-react`, `next-themes`, `sonner` (toasts).
- **Backend:** Node.js (>=20), Express 4, Prisma, PostgreSQL, `zod` (validation),
  `bcryptjs` (password hashing), `jsonwebtoken` (JWT), `helmet`, `cors`,
  `express-rate-limit`, `morgan`. Runtime via `tsx`.
- **Monorepo:** npm workspaces (`apps/*`, `packages/*`).

## Deployment

- **Web:** Vercel (target).
- **API:** Render (target).
- **DB:** PostgreSQL — any of Neon / Supabase / Render / local.
- Current status: not yet deployed; local dev only. Repo is not under git yet.

## Infrastructure

- npm workspaces monorepo at `e:\CollegeOs`.
- Apps: `apps/web` (Next.js), `apps/api` (Express). Shared package: `packages/db`
  (Prisma client + schema + seed, published internally as `@collegeos/db`).
- Image optimization via `next/image`; remote images allow-listed in
  `apps/web/next.config.ts` (`images.unsplash.com`, `images.pexels.com`,
  `res.cloudinary.com`).

## APIs

Base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

- `GET  /health` — liveness.
- `POST /api/auth/login` — email+password → `{ token, user }` (rate-limited).
- `GET  /api/auth/me` — current user (Bearer token).
- `GET  /api/public/content` — aggregate landing payload (published/active only).
- `GET  /api/public/news` — published news.
- `GET  /api/public/events` — published events.
- `/api/admin/*` — JWT + `ADMIN` role required. Generic CRUD for: `news`,
  `events`, `departments`, `courses`, `faculty`, `stats`, `recruiters`,
  `testimonials`, `gallery`, `banners`; plus `settings` (key/value upsert).

## Database Design

PostgreSQL via Prisma (`packages/db/prisma/schema.prisma`). Models:
- **User** (`Role` enum: STUDENT, FACULTY, HOD, PLACEMENT_OFFICER, ADMIN;
  default ADMIN) — auth identity.
- **Setting** — key/unique, JSON value (hero copy, contact info, singletons).
- **Stat** (`StatGroup`: HOME | PLACEMENT) — animated counters.
- **Banner**, **News**, **Event** — site content (slugged, publishable).
- **Department** → has many **Course**, **Faculty** (relations, `SetNull`).
- **Recruiter**, **Testimonial**, **GalleryImage** — social proof / media.

Most content models carry `order`, `isPublished`/`isActive`, and timestamps;
indexed on publish/order fields. See `ARCHITECTURE.md` for the schema detail.

## Security

- JWT bearer auth; admin endpoints gated by `requireAuth` + `requireRole("ADMIN")`.
- Passwords hashed with bcrypt; login is rate-limited (50 / 15 min).
- `helmet`, CORS allow-list (`CORS_ORIGIN`), 1MB JSON body cap.
- **Open risks (see AI_HANDOFF "Technical debt"):** JWT in `localStorage`;
  insecure dev `JWT_SECRET` fallback (must override in prod); default seeded
  admin credentials (must change).

## Future Roadmap

Phase-by-phase. See `TASKS.md` for the prioritized, trackable breakdown.
Phases 1–2 done; 3–15 cover auth/RBAC, portals, academics, notices, admissions,
placements, library, events, alumni, analytics, AI assistant — plus the
cross-cutting work: tests, CI/CD, deployment, media uploads, and git init.
