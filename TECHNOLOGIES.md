# FrameForge AI Image Creation — Technologies & Skill Tracker

This document tracks every technology genuinely used in FrameForge AI Image Creation (Lumen), organized into three categories relative to your resume skills, with beginner-friendly explanations and interview Q&A.

---

## Category 1: Skills Already Listed on Your Resume

### 1. HTML (via JSX)
- **What it is:** The markup language that defines the structure of every web page (headings, buttons, forms, images, links).
- **Why the project uses it:** Every UI screen — landing page, login, dashboard, generator, history, profile, settings — renders semantic HTML.
- **Where it is used:** `src/routes/**/*.tsx`, `src/components/**/*.tsx`.
- **How it works (simple English):** React components return JSX that looks like HTML; the browser receives real HTML elements to display.
- **How it connects:** Styled with CSS/Tailwind, made interactive with JavaScript/TypeScript.
- **Learn for interviews?** Yes (core foundational skill).
- **Interview Q&A:** *Q: Why use semantic HTML tags like `<header>`, `<nav>`, `<main>`, and `<button>` instead of `<div>` everywhere?*  
  **A:** Semantic tags improve accessibility (screen readers, keyboard navigation), SEO, and code readability.

### 2. CSS (Tailwind CSS v4 & Custom Styles)
- **What it is:** The styling language controlling colors, dark luxury theme, crimson glows, glassmorphism, spacing, scrollbars, and responsive layouts.
- **Why the project uses it:** Gives FrameForge its dark cinematic visual identity across mobile, tablet, and desktop.
- **Where it is used:** `src/styles.css` and `className` utility classes across `src/`.
- **How it works (simple English):** Tailwind turns short utility classes (like `rounded-2xl p-5`) into optimized CSS rules during the build.
- **How it connects:** Controls the visual presentation of HTML elements created by React.
- **Learn for interviews?** Yes (flexbox, grid, responsive breakpoints, box model).
- **Interview Q&A:** *Q: How did you make the dashboard sidebar responsive on mobile screens?*  
  **A:** On large screens (`lg:`) it renders as a fixed left sidebar (`hidden lg:flex`); on mobile it turns into an animated slide-out drawer toggled by a menu button.

### 3. JavaScript (via TypeScript)
- **What it is:** The programming language powering interactivity in both the browser and server functions.
- **Why the project uses it:** Handles form state, authentication, API requests, downloads, filtering, and server-side AI orchestration.
- **Where it is used:** Entire `src/` codebase.
- **How it works (simple English):** TypeScript adds type safety while coding, then Vite compiles everything into standard JavaScript for browsers and Cloudflare Workers.
- **How it connects:** Bridges UI events (clicks/forms) with backend REST APIs and SQL database calls.
- **Learn for interviews?** Yes (promises, async/await, closures, array methods).
- **Interview Q&A:** *Q: What happens when you `await` a server function in JavaScript?*  
  **A:** Execution pauses cleanly until the asynchronous HTTP Promise resolves (or rejects on error) without freezing the browser UI.

### 4. SQL & DBMS (PostgreSQL via Supabase)
- **What it is:** Structured Query Language for creating tables, foreign keys, indexes, constraints, triggers, and atomic transactions in a relational database.
- **Why the project uses it:** Permanently stores users' profiles, credit balances, transaction audit logs, generated image metadata, and preferences — preventing client-side tampering.
- **Where it is used:** `supabase/migrations/*.sql`.
- **How it works (simple English):** Related tables link back to `auth.users(id)` via foreign keys. Row Level Security (RLS) ensures each user can only read/manage their own rows.
- **How it connects:** Our server functions call SQL RPC functions (`consume_credits`, `refund_credits`, `check_generation_rate_limit`) using row-level locks (`FOR UPDATE`).
- **Learn for interviews?** Yes (high priority!).
- **Interview Q&A:** *Q: How do you stop a user from double-clicking Generate and spending credits they don't have (race condition)?*  
  **A:** Inside PostgreSQL, `consume_credits` uses `SELECT balance ... FOR UPDATE` to lock the user's credit row during the transaction before checking and subtracting the balance.

### 5. REST APIs
- **What it is:** Standard HTTP request/response communication between client, server, Supabase, and Cloudflare Workers AI.
- **Why the project uses it:** Fetches database records, verifies sessions, creates signed image URLs, and calls AI image models.
- **Where it is used:** `src/lib/studio-api.functions.ts`, `src/lib/cloudflare-ai.server.ts`, `src/integrations/supabase/client.ts`.
- **How it works (simple English):** Requests carry headers (like `Authorization: Bearer <token>`) and JSON payloads; servers validate them and return data or HTTP error codes.
- **How it connects:** Connects the React UI to PostgreSQL and Cloudflare Workers AI without exposing secret keys to browsers.
- **Learn for interviews?** Yes.
- **Interview Q&A:** *Q: Why shouldn't the frontend call the AI image REST API directly with an API token?*  
  **A:** Any token shipped to the browser is visible in DevTools and Network tabs, allowing attackers to steal it and run up usage or bypass credit checks.

### 6. Dynamic UI Rendering
- **What it is:** Updating the screen automatically when data changes (loading shimmers, newly generated images, search filters, favorite hearts, credit counter).
- **Why the project uses it:** Makes the studio feel instant and app-like without full page reloads.
- **Where it is used:** `src/routes/_authenticated/generate.tsx`, `dashboard.tsx`, `history.tsx`, `src/hooks/useStudioData.ts`.
- **How it works (simple English):** React tracks state and TanStack Query caches server responses; when a mutation finishes, only the changed parts re-render.
- **How it connects:** Driven by responses from server functions and Supabase Auth state changes.
- **Learn for interviews?** Yes.
- **Interview Q&A:** *Q: What is optimistic UI updating, and where did you use it?*  
  **A:** When toggling a favorite heart, React Query updates the UI immediately before the server responds, and rolls back automatically if the server request fails.

### 7. Git and GitHub
- **What it is:** Version control system and cloud code hosting platform.
- **Why the project uses it:** Safely backs up every milestone, tracks changes, keeps `.env` secrets ignored via `.gitignore`, and connects to deployment.
- **Where it is used:** `.git/`, `.gitignore`, GitHub remote `origin`.
- **How it works (simple English):** Each commit is a snapshot; pushing sends snapshots to GitHub.
- **How it connects:** Lets us roll back safely and integrate CI/CD deployments.
- **Learn for interviews?** Yes.
- **Interview Q&A:** *Q: Why is `.env` listed in `.gitignore` while `.env.example` is committed?*  
  **A:** `.env` holds real secrets/keys that must never be pushed to GitHub; `.env.example` documents only the required variable names with fake placeholders.

### 8. Object-Oriented Programming (OOP) & Software Engineering Fundamentals
- **What it is:** Encapsulation, separation of concerns, modular files, error handling, validation, and security-by-default design.
- **Why the project uses it:** Keeps browser code, server-only code, SQL rules, and validation schemas cleanly separated.
- **Where it is used:** `src/lib/*.server.ts`, `src/lib/generation-config.ts`, `src/hooks/useStudioData.ts`, `src/routes/_authenticated/route.tsx`.
- **How it works (simple English):** Using `Proxy`, `Error`, `Headers`, `URL`, `Set`, `Map`, and modular helper files prevents duplicated logic and accidental secret leaks.
- **How it connects:** Forms the backbone making the entire project maintainable and secure.
- **Learn for interviews?** Yes.
- **Interview Q&A:** *Q: What is separation of concerns in this codebase?*  
  **A:** UI components handle display, `studio-api.functions.ts` handles server RPCs/auth, `cloudflare-ai.server.ts` talks to Workers AI, and SQL migrations enforce data integrity/RLS.

*(Note: **Python** and **C/C++** from your resume are not used in this project because the existing Lovable stack is full-stack JavaScript/TypeScript + PostgreSQL.)*

---

## Category 2: Existing Lovable Technologies (Not on Your Resume)

### 1. React 19
- **What it is:** JavaScript library for building reusable UI components.
- **Why the project uses it:** Powers the entire frontend generated by Lovable.
- **Where it is used:** All `.tsx` files in `src/`.
- **How it works:** Components are functions returning UI based on props and state.
- **How it connects:** Paired with TanStack Router, TanStack Query, Tailwind, and Framer Motion.
- **Learn for interviews?** Yes (high value for web roles).
- **Interview Q&A:** *Q: What is the difference between props and state in React?*  
  **A:** Props are read-only inputs passed from parent to child; state is mutable data managed inside a component that triggers re-renders when updated.

### 2. TypeScript
- **What it is:** JavaScript with static type checking.
- **Why the project uses it:** Catches bugs (missing fields, wrong SQL columns, bad props) at compile time before running the app.
- **Where it is used:** `tsconfig.json`, all `.ts` and `.tsx` files, `src/integrations/supabase/types.ts`.
- **How it works:** Checked with `npx tsc --noEmit`, then stripped out when compiled to JS.
- **How it connects:** Shares strict schemas with Zod and Supabase database types.
- **Learn for interviews?** Recommended (very popular in modern JS jobs).
- **Interview Q&A:** *Q: Does TypeScript enforce types at runtime in the browser?*  
  **A:** No — TypeScript types are erased during compilation; runtime input validation uses **Zod**.

### 3. TanStack Start & TanStack Router
- **What it is:** Full-stack React framework (SSR + server functions) with file-based routing.
- **Why the project uses it:** Chosen by Lovable's template; lets frontend and secure server functions live in one repo.
- **Where it is used:** `src/routes/`, `src/router.tsx`, `src/start.ts`, `src/server.ts`, `src/lib/studio-api.functions.ts`.
- **How it works:** Files under `src/routes/` become URLs automatically; `createServerFn` creates backend RPC endpoints that never ship server-only imports to the browser.
- **How it connects:** Runs on Vite in dev and compiles via Nitro into a Cloudflare Worker in production.
- **Learn for interviews?** Optional (knowing general SSR + routing concepts is enough).
- **Interview Q&A:** *Q: How do protected routes work in TanStack Router?*  
  **A:** `src/routes/_authenticated/route.tsx` checks `supabase.auth.getUser()` inside `beforeLoad` and redirects unauthenticated visitors to `/login`.

### 4. TanStack React Query
- **What it is:** Server-state caching and mutation library.
- **Why the project uses it:** Shares live SQL credits, images, and settings across the sidebar, dashboard, generator, and history without redundant fetches.
- **Where it is used:** `src/hooks/useStudioData.ts`, `src/routes/__root.tsx`.
- **How it works:** Caches API responses under keys (`["studio", "overview"]`) and updates/invalidates them on mutations.
- **How it connects:** Calls TanStack Start server functions and keeps UI synced.
- **Learn for interviews?** Nice to know conceptually.
- **Interview Q&A:** *Q: Why clear React Query's cache on sign-out?*  
  **A:** So the next person signing in on the same browser never sees the previous user's cached private images or credits.

### 5. Vite 8 & Nitro 3
- **What it is:** Build tool (`Vite`) and universal server bundler (`Nitro`) that compiles the app for Cloudflare Workers.
- **Why the project uses it:** Fast dev server and production build generating `.output/public` + `.output/server/index.mjs`.
- **Where it is used:** `vite.config.ts`, `package.json`.
- **How it works:** Bundles React for browsers and server routes for Cloudflare Workers.
- **How it connects:** Reads `wrangler.jsonc` so the Workers AI binding (`env.AI`) is baked into `.output/server/wrangler.json`.
- **Learn for interviews?** Basic familiarity only.
- **Interview Q&A:** *Q: Why do we need Nitro instead of deploying only static HTML/JS files?*  
  **A:** Static hosting (like GitHub Pages) cannot run server-side code to verify JWTs, call Cloudflare Workers AI privately, or hold `SUPABASE_SECRET_KEY`.

### 6. Supabase (PostgreSQL, Auth & Private Storage)
- **What it is:** Open-source Backend-as-a-Service providing PostgreSQL database, Auth (email/password + Google OAuth), and private file Storage.
- **Why the project uses it:** Existing app already uses `@supabase/supabase-js` and SQL migrations; Phase 3–4 migrated you to your own independent free Supabase project.
- **Where it is used:** `src/integrations/supabase/`, `src/lib/supabase-server.server.ts`, `supabase/migrations/`.
- **How it works:** Browser uses the publishable key (`sb_publishable_...`) with RLS protection; server uses the secret key (`sb_secret_...`) strictly after verifying the user's JWT.
- **How it connects:** Stores user auth identities, profiles, credit balances, generation rows, settings, and private image files.
- **Learn for interviews?** Yes (great DBMS + auth showcase).
- **Interview Q&A:** *Q: Why store generated images in a private Storage bucket with signed URLs instead of a public bucket?*  
  **A:** With a private bucket, one user cannot guess another user's image URL; only the authenticated owner receives short-lived (1-hour) signed URLs.

### 7. Radix UI / shadcn-ui, Framer Motion, Lucide Icons, Sonner, Zod
- **What they are:** Accessible UI primitives, animation library, icon set, toast notifications, and runtime input validation (`Zod`).
- **Why the project uses them:** Powers the existing dark luxury animations, modals, icons, toast alerts, and safe backend prompt validation.
- **Where they are used:** `src/components/ui/`, `src/routes/`, `src/lib/generation-config.ts`.
- **How they work:** Zod rejects invalid prompts/UUIDs/ratios before touching SQL or AI; Framer Motion animates transitions cleanly.
- **How they connect:** Enhance UX and runtime security on top of React.
- **Learn for interviews?** Know **Zod** (runtime validation) well; the rest are UI helpers.
- **Interview Q&A:** *Q: Why validate inputs with Zod on the server if the frontend already validates them?*  
  **A:** Attackers can bypass the frontend using `curl` or DevTools, so server-side validation is mandatory for security.

---

## Category 3: New Technologies Introduced During Phase 3 & 4

### 1. Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell` & `@cf/black-forest-labs/flux-2-klein-4b`)
- **What it is:** Serverless AI inference platform running open-weight image models on Cloudflare's edge GPUs with a free daily allocation (10,000 Neurons/day).
- **Why it was introduced:** Replaced the mock `setTimeout` + static sample images with real, free-tier text-to-image generation. (Note: `stable-diffusion-xl-lightning` was deprecated by Cloudflare on 2026-11-20; we caught it during live testing and upgraded to `flux-2-klein-4b`.)
- **Where it is used:** `src/lib/cloudflare-ai.server.ts`, `src/lib/generation-config.ts`, `wrangler.jsonc`.
- **How it works (simple English):**
  - For **`1:1` square (1024×1024)**, it runs **`FLUX.1 Schnell`** (accepts JSON `prompt` + `steps` 4–8; returns base64 JPEG).
  - For **`3:4`, `4:3`, `16:9`, `9:16`**, it runs **`FLUX.2 Klein 4B`** (accepts `multipart/form-data` with `prompt`, `width`, `height`, fixed 4-step distilled inference; returns base64 JPEG).
  - Server detects exact image format (`PNG`/`JPEG`/`WEBP`) via file magic bytes!
- **How it connects:** Called only server-side inside `generateImageFn` via the native `env.AI` binding on Cloudflare Workers (or server-only REST API token for local Node dev).
- **Learn for interviews?** Yes (great AI engineering talking point!).
- **Interview Q&A:** *Q: Why does your app use two models on Cloudflare Workers AI instead of passing width/height to FLUX.1 Schnell?*  
  **A:** Cloudflare's FLUX.1 Schnell schema only accepts `prompt` and `steps` and always outputs 1024×1024 square images, so we route non-square ratios to FLUX.2 Klein 4B which genuinely supports custom `width` and `height` via `multipart/form-data`.

### 2. Wrangler Config (`wrangler.jsonc`) & Cloudflare Workers AI Binding (`env.AI`)
- **What it is:** Configuration file telling Cloudflare Workers which runtime flags (`nodejs_compat`) and bindings (`AI`) to attach to your app.
- **Why it was introduced:** Gives the server direct, token-free access to Workers AI in production without storing an AI API token secret.
- **Where it is used:** `wrangler.jsonc`, `src/lib/runtime-env.server.ts`, `src/server.ts`.
- **How it works (simple English):** When Cloudflare runs the Worker, it injects `env.AI` into `globalThis.__env__`, which our server helper reads securely.
- **How it connects:** Automatically merged by Nitro into `.output/server/wrangler.json` during `npm run build`.
- **Learn for interviews?** Good to understand conceptually (serverless bindings vs API keys).
- **Interview Q&A:** *Q: What is the security benefit of a Cloudflare Workers AI binding (`env.AI`) over an API key?*  
  **A:** There is no static bearer token to leak, rotate, or accidentally commit — Cloudflare binds AI access directly to the Worker inside the platform.

### 3. Node.js `AsyncLocalStorage` (`node:async_hooks`)
- **What it is:** Built-in Node/Workers API (enabled by `nodejs_compat`) that keeps per-request context safely isolated across concurrent async calls.
- **Why it was introduced:** Allows server functions to read Cloudflare `env` bindings safely per request without passing `env` through every function argument.
- **Where it is used:** `src/lib/runtime-env.server.ts`, `src/server.ts`.
- **How it works (simple English):** Each incoming HTTP request gets its own isolated pocket of memory storing `env` bindings.
- **How it connects:** Bridges `src/server.ts` with `supabase-server.server.ts` and `cloudflare-ai.server.ts`.
- **Learn for interviews?** Optional (bonus points for backend/concurrency awareness).
- **Interview Q&A:** *Q: Why use `AsyncLocalStorage` instead of a plain module-level variable for request context?*  
  **A:** In concurrent servers, two simultaneous requests can overwrite a shared global variable; `AsyncLocalStorage` isolates context per async execution chain.
