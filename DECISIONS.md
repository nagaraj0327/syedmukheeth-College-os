# DECISIONS.md

> Record every important decision. Newest first.
> Format: Date / Decision / Reason / Alternatives Considered / Impact.

---

### 2026-06-21 — API tsconfig: `moduleResolution: node16` (drop ignoreDeprecations)
- **Decision:** Change `apps/api/tsconfig.json` from `module: commonjs` /
  `moduleResolution: node` (+ `ignoreDeprecations`) to `module`/`moduleResolution:
  "node16"`.
- **Reason:** The installed CLI TypeScript (5.9.3) and the IDE's TS server
  disagreed on the required `ignoreDeprecations` value for the deprecated `node`
  resolution (`"5.0"` vs `"6.0"`), so no single value cleared both — CLI threw
  `TS5103`. `node16` is non-deprecated under both, needs no suppression, and
  typechecks the whole API cleanly. The app is run by `tsx` (esbuild) so the
  emit/module setting doesn't affect runtime.
- **Alternatives Considered:** Pin a value and accept one side erroring (bad DX);
  bump `typescript` across all workspaces (wider blast radius); `nodenext`/
  `bundler` (overkill / incompatible with CJS module setting).
- **Impact:** API typechecks clean on CLI and in-editor; no behavior change.

### 2026-06-21 — Phase 3 portal auth: shared JWT, role-permissive provider
- **Decision:** Add a separate `PortalAuthProvider` for `/zone` that reuses the
  same JWT `tokenStore` as the admin provider but accepts **any** authenticated
  role (the portal renders role-specific views rather than gating by one role).
  Wired it into the root layout so `/login` and `/zone` share the session.
- **Reason:** Students/faculty/HOD/placement all use one portal; the admin
  provider's hard `role === "ADMIN"` rejection is wrong for it. Root-level mount
  lets login and the portal share one session and enables future header
  integration.
- **Alternatives Considered:** One unified provider for admin+portal (admin's
  ADMIN-only rule conflicts); a Next.js route group `(portal)` with a shared
  layout (more invasive folder moves); httpOnly-cookie sessions (better security,
  deferred — tracked as debt; kept localStorage for consistency with admin now).
- **Impact:** `/admin` pages now mount both providers (one extra `/me` call —
  negligible). Demo users seeded for every role. RBAC verified (STUDENT→403 on
  admin routes).

### 2026-06-21 — Use Neon (serverless Postgres) as the database
- **Decision:** Connect to a user-provided Neon PostgreSQL instance via the
  pooled connection string; store it in gitignored `.env` files.
- **Reason:** No local Postgres on the Windows dev box; Neon unblocks running,
  seeding, and verifying all DB-backed phases. Pooled endpoint suits serverless
  API hosting (Render/Vercel).
- **Alternatives Considered:** Local Postgres/Docker (not installed); Supabase
  (equivalent; Neon was provided).
- **Impact:** Phases 3+ can now be built and verified for real. Secret lives only
  in `.env` (gitignored); a generated `JWT_SECRET` replaced the insecure default.

### 2026-06-21 — Replace dead Unsplash hero image with a verified working URL
- **Decision:** Swap hero/gallery image `photo-1523050854058-8df90110c9f1`
  (HTTP 404) for `photo-1627556704302-624286467c65` (verified 200, graduation
  theme) in both `cms.ts` and `content.ts`.
- **Reason:** The homepage rendered a broken-image icon; the dead ID was reused
  in two places.
- **Alternatives Considered:** Local/Cloudinary-hosted image (deferred — bigger
  change, tracked in roadmap); a different stock provider (Pexels is already
  allow-listed but Unsplash kept for consistency).
- **Impact:** Homepage hero and gallery render correctly. Underlying fragility
  (hard-coded remote URLs) remains — tracked in `TASKS.md`.

### 2026-06-21 — Add author credit "Designed & built by Syed Mukheeth" to footer
- **Decision:** Add a LinkedIn-linked credit
  (`https://www.linkedin.com/in/syedmukheeth/`) in `site-footer.tsx`.
- **Reason:** Explicit user request to attribute authorship professionally.
- **Alternatives Considered:** Sourcing from `site.ts` config (overkill for a
  single hard-coded credit); a separate "Credits" page (heavier than warranted).
- **Impact:** Visible attribution sitewide via the shared footer.

### 2026-06-21 — Adopt a file-based AI-to-AI handoff system
- **Decision:** Maintain six root docs (`AI_HANDOFF`, `PROJECT_CONTEXT`,
  `ARCHITECTURE`, `TASKS`, `DECISIONS`, `CHANGELOG`) updated on every major task.
- **Reason:** Enable any new AI to be productive within 5 minutes and preserve
  continuity across sessions/agents.
- **Alternatives Considered:** Single monolithic doc (poor separation); relying
  only on README + git history (repo isn't even under git yet).
- **Impact:** Mandatory read/update protocol now governs all future work.

---

## Pre-existing architectural decisions (reconstructed from the codebase)

> These predate this handoff system; recorded here for continuity.

### npm workspaces monorepo (`apps/*`, `packages/*`)
- **Reason:** Share the Prisma client (`@collegeos/db`) between API and any
  future services; keep web + api + db versioned together.
- **Alternatives:** Turborepo/pnpm (more tooling than needed at this size);
  separate repos (harder to share the DB package).
- **Impact:** Root scripts orchestrate per-workspace `dev`/`build`/`db:*`.

### PostgreSQL + Prisma for persistence
- **Reason:** Relational integrity for academics/placements relations; Prisma's
  typed client + migrations speed development.
- **Alternatives:** MongoDB (weaker for relational academic data); raw SQL.
- **Impact:** Schema in `packages/db`; `Setting` model uses a JSON column for
  flexible singletons (hybrid relational + document where useful).

### Express + a generic CRUD factory for the admin API
- **Reason:** Most content models need identical list/read/create/update/delete;
  a factory removes boilerplate and centralizes auth + validation.
- **Alternatives:** Hand-written routes per model (repetitive); a heavier
  framework like NestJS (overkill for current scope).
- **Impact:** `lib/crud.ts` powers all `/api/admin/*` resources; new models are a
  few lines in `admin.ts` + a zod schema.

### Bundled-seed fallback for the public site (`cms.ts`)
- **Reason:** Hard requirement that the marketing site never breaks if the API/DB
  is down; also lets the frontend run standalone in dev.
- **Alternatives:** Hard dependency on the API (fragile); static export (loses
  live CMS edits).
- **Impact:** Content has two homes during transition (seed + DB); keep coherent.

### JWT auth with RBAC roles
- **Reason:** Stateless auth that scales across the planned portals; roles
  modeled up front (STUDENT/FACULTY/HOD/PLACEMENT_OFFICER/ADMIN).
- **Alternatives:** Session/cookie store (added infra); a managed auth provider
  (vendor lock-in, deferred).
- **Impact:** Only ADMIN is fully wired today. JWT currently in `localStorage`
  (flagged as tech debt — migrate to httpOnly cookies before exposing portals).

### Next.js 15 App Router + Tailwind v4 + shadcn-style primitives
- **Reason:** Modern RSC/ISR model, premium DX, full control over the design
  system to hit the Linear/Stripe/Apple quality bar.
- **Alternatives:** Pages Router (legacy); a component library like MUI
  (harder to reach bespoke premium look).
- **Impact:** Known Next 15 + Windows `next start` nested-layout 404 bug; use
  `next dev` locally.
