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

---

## Entry 3 — Phase 2 Catalog (`/products`) & Product Detail (`/products/[id]`)
- **Date:** 2026-12-21
- **Team Member:** Faiyaz
- **Phase & Module:** Phase 2 — `/frontend` Catalog & PDP
- **Prompt Summary:** Acted as Senior Frontend Engineer to replace the `/products` and `/products/[id]` route shells with working pages against the Phase 1 API. `/products`: debounced search, category pills, min/max price (with inline min > max validation), minimum-rating pills, sort selector (`newest`, `price_asc`, `price_desc`, `rating_desc`), pagination, filters synced to the URL, a 260px filter rail on desktop that collapses on mobile, zero-CLS skeleton cards, an empty state with "Reset filters", and product cards (`next/image` at 4/3, category badge, star rating, mono price, stock badge, View Details, quick Add to Cart). `/products/[id]`: loading skeleton, 404 fallback, retry on error, full description, price, stock count, seller card, a quantity selector capped by stock, Add to Cart, and a Message Seller link to `/messages?room=product-<id>`. Add to Cart calls `POST /api/cart/items` through `@/lib/api`, shows an `aria-live` toast, and asks the user to log in when they are signed out. Design-system tokens only: no banned colors or icons, and no `/backend` changes.
- **Files Changed:** `frontend/src/app/products/page.tsx`, `frontend/src/app/products/[id]/page.tsx`, `frontend/src/components/catalog/catalog-view.tsx`, `frontend/src/components/catalog/product-detail.tsx`, `frontend/src/components/catalog/product-card.tsx`, `frontend/src/components/catalog/star-rating.tsx`, `frontend/src/components/catalog/stock-badge.tsx`, `frontend/src/components/catalog/use-add-to-cart.tsx`, `frontend/src/lib/catalog.ts`, `docs/PROMPTS_LOG.md`
- **Verification:** Passed. `/frontend` `npm run build` succeeded with zero TypeScript or build errors across all 13 routes. Not yet tested by hand against a running backend.


---

## Entry 4 — Full Auth Hardening, Password Change & Automated QA Suites
- **Date:** 2026-12-21
- **Team Member:** Habibur Rahman
- **Phase & Module:** Auth (Full-Stack) — `/backend` Auth API + Tests, `/frontend` Auth Flows + Tests, `/docs` Updates
- **Prompt Summary:** Acted as Software Engineer and QA Expert to audit and complete full authentication functionality across backend and frontend, add automated test suites, attempt live Chrome browser QA, and update project docs. Backend: made refresh-token rotation atomic (`updateMany` with `revokedAt: null`), restricted `avatarUrl` to `http://`/`https://`, added `POST /api/auth/change-password` (verifies current password, blocks same password, revokes all prior refresh tokens in a Prisma transaction, returns fresh token pair), and added 9 integration/unit tests in `backend/tests/auth.test.ts`. Frontend: extracted shared Zod schemas and open-redirect guard into `frontend/src/lib/auth.ts`, added `subscribeAuthFailure` in `src/lib/api.ts`, fixed refresh-only session restoration and added `changePassword` in `AuthContext`, updated `/login`, `/register` (safe `?next=` redirects, already-signed-in redirect, password visibility toggles), added Security & Password card + member-since display on `/profile`, and added 5 unit tests in `frontend/tests/auth.test.ts`.
- **Files Changed:** `backend/package.json`, `backend/src/routes/auth.ts`, `backend/tests/auth.test.ts`, `frontend/package.json`, `frontend/src/lib/auth.ts`, `frontend/src/lib/api.ts`, `frontend/src/context/auth-context.tsx`, `frontend/src/app/login/page.tsx`, `frontend/src/app/register/page.tsx`, `frontend/src/app/profile/page.tsx`, `frontend/tests/auth.test.ts`, `docs/HANDOFFS.md`, `docs/TEAM_PLAN.md`, `docs/PROMPTS_LOG.md`
- **Verification:** Passed — `backend` tests (`9/9` passed) and `npm run build` (`tsc`) succeeded; `frontend` unit tests (`5/5` passed) and `npm run build` (`next build`, 13 routes) succeeded. Note: Live Chrome browser QA could not connect (`DevToolsActivePort` not found — enable `chrome://inspect/#remote-debugging` in Chrome to run the E2E UI check). Note: Creating `feat/habibur-auth` inside the sandbox failed due to `.git/refs/heads` lock permissions; changes remain cleanly in the working tree for branching/commit.
