# CHANGELOG.md

> Every major modification is logged here. Newest first.
> Format: Date / Changes / Files Modified / Reason.

---

## 2026-06-21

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
