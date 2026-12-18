# AI Prompt Log (`/docs/PROMPTS_LOG.md`)

> **Rule:** Strictly **append-only**. Every team member must append an entry at the end of every setup, planning, or coding prompt session. Never delete or rewrite previous entries.

---

## Entry 1 — Phase 1 Architecture, Docs, Backend Foundation & Frontend Auth UI
- **Date:** 2026-12-18
- **Team Member:** Habibur Rahman
- **Phase & Module:** Phase 1 — Repo Scaffolding, Docs, `/backend` Auth & Starter CRUD APIs, `/frontend` Auth UI & Route Shells
- **Prompt Summary:** Acted as Principal Full-Stack Software Architect to plan all 4 phases, create `AGENTS.md`, `/docs/*`, `/ai/README.md`, root `README.md`, scaffold `/backend` (Express + TypeScript + Prisma + Zod + JWT Auth + Products/Cart/Orders/Messages APIs + seed script + Socket.io stub), scaffold `/frontend` (Next.js App Router + Tailwind + shadcn/ui primitives + Bearer auto-refresh API client + `/login`, `/register`, `/profile` + Phase 2/3 route shells), and verify `npm run build` in both packages.
- **Files Changed:** `AGENTS.md`, `README.md`, `.gitignore`, `/docs/*`, `/ai/README.md`, `/backend/*`, `/frontend/*`
- **Verification:** Passed — `/backend` (`prisma generate`, `prisma db push`, `npm run seed`, `npm run build`) and `/frontend` (`npm run build` across all 13 routes) succeeded with zero errors.

---

## Entry 2 — Mandatory UI/UX Design System & Editorial Refactor
- **Date:** 2026-12-18
- **Team Member:** Habibur Rahman
- **Phase & Module:** Phase 1 — Design System (`/docs/DESIGN_SYSTEM.md`), `AGENTS.md` UI Rules, `/frontend` Editorial Refactor
- **Prompt Summary:** Applied the `ui-ux-pro-max` skill and hard visual constraints (Color Ban on blue/purple/indigo/cyan/magenta/AI gradients; editorial warm light `#FFFFFF`/`#F7F6F3`/`#E5E2DC`/`#141413` and obsidian dark `#0E0F10`/`#17191B`/`#F2F0EC` surfaces; terracotta `#B4532A`/`#C8643A`, forest slate `#1F4E46`, muted amber `#A16207` accents; Icon Anti-Slop Rule removing sparkles/AI badges; `< 2s` performance budget with `next/font`). Generated `/docs/DESIGN_SYSTEM.md`, updated `AGENTS.md`, `README.md`, and `/docs/TEAM_PROMPTS.md`, and refactored all Phase 1 `/frontend` UI components and pages.
- **Files Changed:** `AGENTS.md`, `README.md`, `docs/DESIGN_SYSTEM.md`, `docs/TEAM_PROMPTS.md`, `docs/PROMPTS_LOG.md`, `frontend/src/app/globals.css`, `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`, `frontend/src/app/login/page.tsx`, `frontend/src/app/register/page.tsx`, `frontend/src/app/profile/page.tsx`, `frontend/src/components/layout/navbar.tsx`, `frontend/src/components/layout/route-shell.tsx`, `frontend/src/components/ui/*`
- **Verification:** Passed — `/frontend` `npm run build` succeeded with zero errors across all 13 routes.
