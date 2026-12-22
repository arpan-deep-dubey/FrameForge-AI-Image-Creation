# FrameForge AI Image Creation — Project Progress & Audit

> **Project brand in UI:** Lumen (`FrameForge-AI-Image-Creation` repository)  
> **Last updated:** 2026-12-23  
> **Live URL:** https://frameforge-ai-image-creation.arpandubey21.workers.dev/  
> **Current phase:** All 9 phases complete (deployed live to Cloudflare Workers Free Tier; final 2-minute Google Cloud Branding + Supabase Redirect URL update ready for user).

---

## Phase Status Overview

| Phase | Description | Status |
| :--- | :--- | :--- |
| **Phase 1** | Audit the existing project | Completed |
| **Phase 2** | Push existing project backup to GitHub | Completed (`80e02b0` on `main`) |
| **Phase 3** | Complete application features (replace mocks with real AI + DB) | Completed & live |
| **Phase 4** | Backend, SQL schema, security, credits & rate limiting | Completed & verified live (23/23 checks passed) |
| **Phase 5** | Technology & skill tracking (`TECHNOLOGIES.md`) | Completed |
| **Phase 6** | Testing, responsiveness, and security verification | Completed (live DB/AI, 9/9 live HTTP 200 routes, zero secret leaks) |
| **Phase 7** | Professional `README.md` & milestone commits | Completed |
| **Phase 8** | Free-tier deployment preparation & approval | Deployed live (`frameforge-ai-image-creation.arpandubey21.workers.dev`) |
| **Phase 9** | Interview prep, Hinglish walkthrough & resume bullets | Completed ([INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md)) |

---

## Phase 1: Full Audit Summary

### 1. Actual Technology Stack & Dependencies

- **Framework:** React 19 + TanStack Start (SSR/full-stack React framework built on Vite 8 + Nitro 3) + TanStack Router (file-based routing)
- **Language:** TypeScript 5.8 (compiles to JavaScript)
- **Styling & UI:** Tailwind CSS v4, custom dark luxury/crimson theme (`src/styles.css`), Radix UI primitives (shadcn/ui components in `src/components/ui/`), Framer Motion animations, Lucide icons, Sonner toast notifications
- **State & Data Fetching:** TanStack React Query, React `useSyncExternalStore` + `localStorage` (`src/lib/studio-store.ts`), React Hook Form + Zod
- **Backend / Database / Auth:** Supabase (`@supabase/supabase-js` v2.111.0, PostgreSQL with SQL migrations & RLS), Lovable Cloud Auth (`@lovable.dev/cloud-auth-js`) for Google OAuth
- **Build & Runtime Tooling:** Vite 8, Nitro 3 (configured for Cloudflare target by default via `@lovable.dev/vite-tanstack-config`), ESLint 9, Prettier 3, Node.js v22.14.0 (`npm` v10.9.2 installed; `bun` not installed locally, though `bun.lock` and `bunfig.toml` exist alongside `package-lock.json`)
- **Existing Dependencies Check:** `node_modules/` is **not installed yet** locally (ZIP extract).

### 2. How Each Layer Currently Works

- **Frontend:** File-based routes in `src/routes/`. Public pages: `/`, `/features`, `/pricing`, `/api`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/privacy`, `/terms`. Protected pages in `src/routes/_authenticated/`: `/dashboard`, `/generate`, `/history`, `/profile`, `/settings`.
- **Authentication:** Real Supabase Auth wired for email/password login & signup, password recovery (`/forgot-password` + `/reset-password`), Google OAuth via `src/integrations/lovable/index.ts`, session listener in `src/routes/__root.tsx`, and route guard in `src/routes/_authenticated/route.tsx`.
- **Database:** Only **one SQL table** exists in `supabase/migrations/`: `public.profiles` (`id`, `display_name`, `avatar_url`, `created_at`, `updated_at`) with Row Level Security (RLS), `set_updated_at()` trigger, and `handle_new_user()` trigger on `auth.users`.
- **Credits, History, Favorites & Prompts:** **Not in database yet.** Currently stored in browser `localStorage` under `lumen.studio.v1` (`src/lib/studio-store.ts`) with hardcoded seed data (`credits: 2340`, `creditsMax: 3500`, 8 sample images).
- **AI Image Generation:** **Simulated / mocked.** `src/routes/_authenticated/generate.tsx` uses a `setTimeout(..., 2200)` and returns 4 local showcase images (`showcase-1.jpg` to `showcase-4.jpg`).
- **Server Layer:** `src/server.ts` and `src/start.ts` provide SSR error handling and attach Supabase Bearer tokens (`attachSupabaseAuth`). `src/integrations/supabase/client.server.ts` (service role) and `auth-middleware.ts` (`requireSupabaseAuth`) exist but are **not yet used** by any generation endpoint.

### 3. Functional vs. Incomplete Features, Bugs & Placeholders

| Area | Status | Details |
| :--- | :--- | :--- |
| Landing, Features, Pricing, Privacy, Terms pages | Functional (UI) | Dark luxury crimson theme, animations, responsive layout complete |
| Email login & signup | Real (untested locally) | Wired to Supabase Auth; needs live testing once dependencies installed |
| Google OAuth | Real (via Lovable Cloud) | Uses `@lovable.dev/cloud-auth-js`; verify redirect URLs when deploying off Lovable |
| Password recovery | Implemented with **bug risk** | `/reset-password` only checks `#type=recovery&access_token=...` in URL hash; Supabase PKCE flow sends `?code=` instead and emits `PASSWORD_RECOVERY` auth event |
| Protected routes | Implemented | `src/routes/_authenticated/route.tsx` redirects unauthenticated users to `/login` with `redirect` param |
| Profile page | Real (DB) | Reads/updates `public.profiles`; **note:** "Pro plan" is hardcoded text, avatar upload button is decorative (URL input only) |
| Dashboard | Partially mocked | Shows real profile name, but credits, generations, favorites, and "Pro" plan are all from local `studio-store.ts` |
| AI Image Generation | **Mocked** | Cycles 4 static JPG files after a 2.2s delay; "Enhance prompt" button and Reference Image dropzone have no logic |
| History page | Partially real (local) | Reads from `localStorage` `studio-store.ts` with search/filter/favorite/download, NOT persisted in SQL database |
| Generation Details modal | Partially real (local) | Copy prompt, favorite, download, regenerate work against local store; "Lumen v4" model label is hardcoded |
| Buy Credits modal | **Mocked (demo)** | Adds free credits instantly in `localStorage` (also says "no payment required") |
| Settings page | **Mocked** | Toggles reset on page refresh; "Request export" and "Delete" buttons do nothing |
| API page (`/api`) | Marketing placeholder | Shows fake `@lumen/sdk` code snippet; no real API endpoint yet |
| Footer links | Placeholders | Social icons and Company/License/Security links point to `#` |
| Mobile dashboard sidebar | **Bug / UX gap** | `DashboardSidebar` uses `hidden lg:flex` with no mobile menu/drawer on screens `< 1024px` |
| Signup vs. initial credits mismatch | **Bug** | UI says "50 free credits" on signup/pricing, but `studio-store.ts` seeds `2340` credits |
| Password recovery / Download filename | Minor bug | `downloadImage` always saves as `.jpg` even if real AI generates `.png`/`.webp` |

### 4. Security Findings

1. **CRITICAL — `.env` was NOT listed in `.gitignore`:** Fixed in Phase 2 preparation by adding `.env`, `.env.*`, `!.env.example` to `.gitignore` and creating a safe `.env.example`.
2. **HIGH — Client-side credit manipulation:** Because credits live in `localStorage` (`studio-store.ts`), anyone can open DevTools and edit their credits to `999999`. Must move credits to SQL with server-side RPC/atomic transactions and RLS preventing direct client updates.
3. **MEDIUM — `profiles` table has no `DELETE` policy** (GRANT exists, policy missing) and no `credit_balance` / `generations` / `credit_transactions` tables yet.
4. **MEDIUM — Open/unvalidated `avatar_url`:** Profile page allows saving any URL string into `avatar_url` without validating `https://` protocol.
5. **MEDIUM — Hardcoded `Lumen v4` / no server-side rate limiting or prompt validation yet:** To be implemented with the real AI server endpoint in Phase 3/4.
6. **MEDIUM — External API key protection:** Must store the AI image generation API key strictly as a server-side secret (never `VITE_`), called only inside server functions/routes protected by `requireSupabaseAuth`.
7. **GOOD — No hardcoded secrets found** in `src/`, `supabase/`, or `.lovable/`. `.env` currently holds only Supabase project ID, URL, and publishable key (no `SUPABASE_SERVICE_ROLE_KEY` or AI key).
8. **GOOD — Open-redirect protection:** `safePath()` in `src/routes/login.tsx` blocks `//` and non-`/` redirects.
9. **GOOD — RLS & trigger hygiene:** `profiles` enables RLS, scopes policies to `auth.uid() = id`, sets `search_path = public`, and revokes execute on `handle_new_user()`.

### 5. Resume Skills vs. Project Technologies

| Your Resume Skill | Used in This Project? | How |
| :--- | :--- | :--- |
| HTML | Yes | Semantic JSX/HTML structure rendered by React |
| CSS | Yes | `src/styles.css`, Tailwind CSS v4, glassmorphism, animations, custom scrollbar |
| JavaScript | Yes | Core runtime (written in TypeScript, compiles to JS) |
| SQL | Yes | Supabase PostgreSQL schema, migrations, triggers, RLS policies (`supabase/migrations/`) |
| REST APIs | Yes | Supabase REST/PostgREST calls & upcoming AI image generation API integration |
| Dynamic UI Rendering | Yes | React 19 state, TanStack Router, Framer Motion transitions, conditional views |
| Git and GitHub | Yes | Version control, safe backup, milestone commits, deployment integration |
| DBMS | Yes | Relational tables, foreign keys (`auth.users`), constraints, atomic credit transactions |
| Object-Oriented Programming | Partial | Classes/objects/Error/Headers/Proxy patterns in JS/TS & SDKs |
| Software Engineering Fundamentals | Yes | Modular architecture, separation of concerns, auth guards, error boundaries, testing |
| Python | Not currently used | Existing app is TypeScript/React full-stack; Python is not needed unless a separate ML microservice is later required |
| C and C++ | Not currently used | Web app stack uses JS/TS + SQL (not C/C++) |

### 6. Detailed Implementation Roadmap

1. **Phase 2 (Next):** Confirm GitHub repo URL, initialize Git, verify `.gitignore` blocks `.env`, commit existing codebase cleanly, and push backup to GitHub.
2. **Phase 3 & 4 (Core Build + Backend/SQL):**
   - Install dependencies locally (`npm install`) and verify baseline build (`npm run build`).
   - Add SQL migration for `public.credits` / `credit_transactions`, `public.generations` (images, prompts, style, aspect ratio, favorite, status, storage path), and `public.user_settings` — all with strict RLS and atomic credit deduction/refund SQL functions.
   - Add Supabase Storage bucket (or safe storage strategy) for generated images with per-user access rules.
   - Build authenticated server function/endpoint (`requireSupabaseAuth`) that validates prompts (Zod), enforces rate limits, atomically deducts credits, calls a free-tier AI image API (with server-only key), stores the image & DB row, and **refunds credits automatically** if generation fails.
   - Wire `/generate`, `/dashboard`, `/history`, `GenerationDetailsModal`, `/settings`, and mobile dashboard drawer to real SQL data (replacing `localStorage` mock store).
   - Fix `/reset-password` to support both PKCE (`code`) and recovery event flows.
   - Validate `avatar_url`, make Enhance Prompt / Reference Image real or cleanly disabled with clear UI, fix signup credit text, fix footer `#` links, and fix dynamic download file extension.
   - Add/update `BuyCreditsModal` to reflect real server-managed free demo credits (or disabled paid checkout pending user approval).
3. **Phase 5:** Create `TECHNOLOGIES.md` covering every resume, Lovable, and new technology with beginner explanations and interview Q&A.
4. **Phase 6:** Full end-to-end testing (build, lint, console, mobile/desktop responsiveness, auth redirects, RLS isolation, credit deduct/refund, secret scan).
5. **Phase 7:** Write comprehensive `README.md` with architecture, setup, SQL schema, API, and deployment docs + milestone commits.
6. **Phase 8:** Evaluate GitHub Pages vs. Cloudflare Pages/Workers (note: **GitHub Pages only serves static files and cannot run server-side AI API proxies or keep API keys secret**, so Cloudflare Pages/Workers — already configured via Nitro in `vite.config.ts` — is the recommended free-tier host). Await user approval before public deployment.
7. **Phase 9:** Produce full architecture walkthrough (English + Hinglish), prompt-to-image flow, 30 project-based interview Q&As, and accurate resume bullets.
