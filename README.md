# CollegeOS

A modern, SaaS-style college digital platform — premium, mobile-first, and enterprise-grade. Built to be customized and deployed for Degree Colleges, Engineering Colleges, and Universities.

## Monorepo layout

```
collegeos/
├─ apps/
│  ├─ web/        # Next.js 15 frontend (landing site + admin CMS + portals)
│  └─ api/        # Express + Prisma REST API (auth + CMS endpoints)
├─ packages/
│  └─ db/         # Prisma schema, client, and seed
└─ package.json   # npm workspaces root
```

## Tech stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Shadcn-style primitives, Framer Motion
- **Backend:** Node.js, Express, PostgreSQL, Prisma (later phases)
- **Auth:** JWT + RBAC (later phases)
- **Storage:** Cloudinary (later phases)
- **Deploy:** Vercel (web) + Render (api)

## Build phases

Phase 1 ✅ premium landing website. Phase 2 ✅ admin CMS (Express + Prisma API, JWT admin auth, config-driven admin UI, ISR-wired landing). Phases 3–15 add full auth/RBAC, student/faculty portals, academics, notices, admissions, placements, library, events, alumni, analytics, and an AI assistant.

## Getting started

### 1. Install

```bash
npm install          # installs all workspaces
```

### 2. Frontend only (landing site with bundled demo content)

```bash
npm run dev          # starts apps/web on http://localhost:3000
```

The landing site works on its own: it reads bundled seed content and only
upgrades to live API data when the API is running (graceful fallback).

### 3. Backend + CMS (Phase 2)

Requires a PostgreSQL database (local install, or a free Neon / Supabase / Render instance).

```bash
# a) Configure env
cp packages/db/.env.example packages/db/.env     # set DATABASE_URL
cp apps/api/.env.example apps/api/.env            # set DATABASE_URL + JWT_SECRET
cp apps/web/.env.example apps/web/.env.local      # NEXT_PUBLIC_API_URL=http://localhost:4000

# b) Set up the database
npm run db:generate     # generate Prisma client
npm run db:push         # create tables (or: npm run db:migrate)
npm run db:seed         # seed demo content + admin user

# c) Run API and web (two terminals)
npm run dev:api         # API on http://localhost:4000
npm run dev:web         # web on http://localhost:3000
```

Then sign in to the CMS at **http://localhost:3000/admin** with the seeded
credentials (`admin@veritas.edu` / `ChangeMe123!` — override via `ADMIN_EMAIL`
/ `ADMIN_PASSWORD` when seeding). Edits appear on the live site within the ISR
revalidation window (default 60s).

> **Local note:** use `npm run dev` for development. `next start` (local
> production preview) has a known Next 15 + Windows bug where routes with a
> nested layout (e.g. `/admin`) 404; this does not affect `next dev` or a
> Vercel/Linux deployment.

## Design system

Academic-authority meets SaaS precision. Deep indigo primary + warm amber accent, `oklch` color tokens with full light/dark support, a serif display + geometric sans type pairing, an 8px spacing grid, soft shadows, and purposeful Framer Motion. Targets Lighthouse 95+ across the board.
