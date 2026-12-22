# FrameForge AI Image Creation — Complete Interview & Architecture Guide

> **Live URL:** https://frameforge-ai-image-creation.arpandubey21.workers.dev/  
> **GitHub:** https://github.com/arpan-deep-dubey/FrameForge-AI-Image-Creation  
> **Important honesty rule:** This guide explains what is genuinely built and tested so you can discuss it accurately — never claim you personally mastered tools you are still learning.

---

## 1. Entire Application Architecture (Simple English + Hinglish)

### English
FrameForge is a full-stack serverless AI text-to-image studio with three clean layers:
1. **Frontend (Browser):** Built with React 19, TypeScript, Tailwind CSS v4, and TanStack Router. Shows the dark luxury crimson UI, landing pages, login/signup, dashboard, generator, gallery history, profile, and settings.
2. **Backend (Cloudflare Workers Server Functions):** Built with TanStack Start + Nitro 3 running on Cloudflare Workers. Handles JWT verification, Zod input validation, rate limiting, atomic credit deduction/refunds, Cloudflare Workers AI calls via the native `env.AI` binding, and private Storage uploads/signed URLs.
3. **Database, Auth & Storage (Supabase PostgreSQL):** Stores user accounts (`auth.users`), `profiles`, `user_credits`, `generations`, `credit_transactions`, `user_settings`, and generated image files inside a private `generations` bucket. Row Level Security (RLS) isolates every user's data.

### Hinglish (Easy Explanation)
Socho FrameForge ek 3-floor ki building hai:
- **Ground Floor (Frontend — React + Tailwind):** Yeh woh screen hai jo user ko dikhti hai — dark luxury crimson theme, buttons, prompt box, dashboard aur gallery. Yahan **koi bhi secret key nahi rakhi jaati**.
- **Middle Floor (Backend — Cloudflare Workers):** Yeh security guard aur manager hai. Jab user "Generate" dabata hai, request pehle yahan aati hai. Yeh check karta hai: *kya user logged in hai? kya prompt valid hai? kya 1 minute mein 6 se zyada request toh nahi ki? kya credits hain?* Uske baad hi yeh Cloudflare ke GPU (`env.AI`) se image banwata hai.
- **Top Floor (Database — Supabase PostgreSQL + Private Storage):** Yahan sab permanent data save hota hai — user profiles, credits (`50` free signup pe), image history, transaction audit log, aur private image files. Har table pe **RLS (Row Level Security)** lagi hai, matlab ek user doosre user ki image ya credits kabhi nahi dekh sakta.

---

## 2. Complete Prompt-to-Image Workflow (Step-by-Step)

1. User types a prompt (e.g., *"A warrior queen at dusk"*), picks a **style** (`Cinematic`), **aspect ratio** (`1:1` or `3:4`), and **steps** (`4/6/8` for `1:1`).
2. Browser calls `generateImageFn()` (TanStack Start server function) — global client middleware (`attachSupabaseAuth`) automatically attaches `Authorization: Bearer <Supabase JWT>`.
3. Server calls `authenticateRequest()` to verify the JWT with Supabase Auth and get the real `userId`. *(Browser-sent user IDs are never trusted!)*
4. **Zod** validates prompt length (`3–1000` chars), style enum, aspect ratio enum, and steps range.
5. Server calls SQL RPC `check_generation_rate_limit()` — blocks users making more than **6 requests per 60 seconds**.
6. Server inserts a `pending` row into `public.generations`.
7. Server calls atomic SQL RPC `consume_credits()` — PostgreSQL locks the user's `user_credits` row (`FOR UPDATE`), checks `balance >= 4`, subtracts `4`, and writes a ledger row into `credit_transactions`.
8. Server selects the verified Cloudflare Workers AI model:
   - **`1:1` (1024×1024):** `@cf/black-forest-labs/flux-1-schnell` via JSON `{ prompt, steps }`
   - **`3:4`, `4:3`, `16:9`, `9:16`:** `@cf/black-forest-labs/flux-2-klein-4b` via `multipart/form-data` (`prompt`, `width`, `height`, fixed 4 steps)
9. Server invokes `env.AI.run(...)` directly through Cloudflare's native **Workers AI binding** (no static token needed in production!).
10. **If AI generation OR upload fails:** Server marks the generation `failed` and automatically calls idempotent `refund_credits()` — user gets their 4 credits back with **no double refund**.
11. **If it succeeds:** Server inspects file **magic bytes** to detect real MIME type (`image/jpeg`, `image/png`, `image/webp`), uploads image bytes to private Storage at `<user_id>/<generation_id>.<ext>`, marks the DB row `completed`, creates a **1-hour signed URL**, and returns the image + updated credit balance.
12. React Query updates the cached studio state instantly — the new image appears and the credit counter drops by 4 across the whole app without refreshing.

---

## 3. Important Code Files Explained (English + Hinglish)

| File | English Explanation | Hinglish Summary |
| :--- | :--- | :--- |
| `supabase/migrations/20261222000000_frameforge_core.sql` | Creates tables, explicit `GRANT`/`REVOKE` permissions, RLS policies, private Storage bucket, signup trigger (50 credits), rate-limit RPC, and atomic credit deduct/refund RPCs. | Poora database brain — tables, security locks, aur automatic 50 free credits + refund logic yahan hai. |
| `src/lib/generation-config.ts` | Single source of truth for costs, rate limits, verified FLUX.1/FLUX.2 specs, style modifiers, avatar URL validation, and Zod schemas. | Saare rules ek jagah — kitne credits katenge, kaunse aspect ratios real supported hain, aur input validation rules. |
| `src/lib/runtime-env.server.ts` | Safely reads Cloudflare Workers runtime bindings (`env.AI`) and secrets using `AsyncLocalStorage` and Nitro's `globalThis.__env__`. | Cloudflare ke `env.AI` binding aur secret keys ko server functions ke andar safely read karne ka helper. |
| `src/lib/supabase-server.server.ts` | Creates server-only Supabase clients preferring `sb_secret_...` keys and verifies Bearer JWT tokens from incoming requests. | User ka login token verify karta hai aur secret key sirf server pe hi use karta hai. |
| `src/lib/cloudflare-ai.server.ts` | Calls FLUX.1 Schnell (JSON) or FLUX.2 Klein 4B (`multipart/form-data`) via `env.AI` binding (with REST fallback for local dev) and detects MIME type via magic bytes. | Asli AI image generator! `1:1` ke liye FLUX.1 aur custom ratios ke liye FLUX.2 Klein 4B chalata hai. |
| `src/lib/studio-api.functions.ts` | Authenticated RPC handlers for loading studio data, generating images (with auto-refund), toggling favorites, deleting creations, saving settings, JSON export, and account deletion. | Backend ke saare endpoints jo frontend call karta hai — security, rate limit aur refund sab yahin coordinate hota hai. |
| `src/hooks/useStudioData.ts` | React Query hooks sharing live DB credits, images, and settings across pages with optimistic favorite updates. | Frontend ka smart cache — credits aur images har page pe live sync rehte hain. |
| `src/routes/_authenticated/route.tsx` | Route guard checking Supabase session before opening protected pages; redirects to `/login?redirect=...`. | Security gate — bina login kiye dashboard ya generate page koi nahi khol sakta. |
| `src/routes/_authenticated/generate.tsx` | Generator UI showing only genuinely supported controls (hides step selector for FLUX.2 Klein 4B's fixed 4 steps). | Image banane wali main screen — real model info aur auto-refund status ke saath. |
| `src/components/site/DashboardSidebar.tsx` | Responsive desktop fixed sidebar + mobile animated slide-out drawer with live credit meter. | Desktop pe fixed sidebar aur mobile pe hamburger slide-out menu. |
| `wrangler.jsonc` | Configures Cloudflare Worker name, `nodejs_compat`, and `"ai": { "binding": "AI" }`. | Cloudflare ko batata hai ki is website ko `AI` binding chahiye. |

---

## 4. Technologies Genuinely Used in the Final Project

- **From your resume:** HTML, CSS, JavaScript, SQL, REST APIs, Dynamic UI Rendering, Git & GitHub, DBMS, OOP concepts, Software Engineering Fundamentals
- **Existing Lovable stack:** React 19, TypeScript, TanStack Start, TanStack Router, TanStack React Query, Tailwind CSS v4, Radix UI / shadcn-ui, Framer Motion, Lucide Icons, Sonner, Vite 8, Nitro 3, Supabase (PostgreSQL, Auth, Storage), Zod
- **Introduced during development:** Cloudflare Workers AI (`flux-1-schnell` & `flux-2-klein-4b`), Cloudflare Workers (`wrangler.jsonc` + `env.AI` binding), Node.js `AsyncLocalStorage`

*(Not used: Python, C/C++.)*

---

## 5. 30 Project-Based Technical Interview Questions & Answers

### Architecture & Full-Stack
1. **Q: Walk me through FrameForge's architecture.**  
   A: It's a 3-tier serverless app: React 19 + TanStack Router on the client, TanStack Start server functions running on Cloudflare Workers (with Nitro 3) for secure API logic and AI calls, and Supabase PostgreSQL + private Storage for auth, relational data, and images.
2. **Q: Why couldn't you deploy FrameForge on GitHub Pages?**  
   A: GitHub Pages only serves static HTML/CSS/JS files. It cannot run server-side code to verify JWTs, hold `SUPABASE_SECRET_KEY`, call Workers AI securely, or issue signed Storage URLs.
3. **Q: Why did you choose Cloudflare Workers AI over other providers?**  
   A: It provides a free daily tier (10,000 Neurons/day), deploys in the same Cloudflare Workers environment as Nitro, and uses a native `env.AI` binding so production requires no static API token.
4. **Q: What happens end-to-end when a user clicks Generate?**  
   A: Attach Bearer JWT → verify user on server → validate with Zod → check SQL rate limit → insert `pending` row → atomically deduct 4 credits (`FOR UPDATE`) → call `env.AI.run()` → upload bytes to private Storage → return signed URL + balance (or refund on failure).
5. **Q: Why use TanStack React Query instead of plain `useState`?**  
   A: React Query caches server responses under query keys (`["studio", "overview"]`), shares live credits across the sidebar/dashboard/generator without duplicate fetches, and supports optimistic UI updates with automatic rollback.
6. **Q: How did you make sure no mock data remained?**  
   A: I replaced the `localStorage` store (`lumen.studio.v1`) and static showcase image cycling with real PostgreSQL tables, private Storage signed URLs, and live Cloudflare Workers AI inference.

### AI Engineering
7. **Q: Why does FrameForge use two AI models (`flux-1-schnell` and `flux-2-klein-4b`)?**  
   A: Cloudflare's `flux-1-schnell` only accepts `prompt` and `steps` and always outputs `1024×1024` square images. For `3:4`, `4:3`, `16:9`, and `9:16`, we route requests to `flux-2-klein-4b`, which genuinely supports custom `width` and `height`.
8. **Q: What real-world deprecation issue did you encounter during testing?**  
   A: Initially we used `@cf/bytedance/stable-diffusion-xl-lightning`, which returned HTTP `410` during live testing because Cloudflare deprecated it on `2026-11-20`. We migrated to Cloudflare's recommended replacement `@cf/black-forest-labs/flux-2-klein-4b` and re-verified it live (`HTTP 200`, 183 KB JPEG).
9. **Q: How do the request payloads differ between FLUX.1 Schnell and FLUX.2 Klein 4B?**  
   A: FLUX.1 Schnell accepts JSON `{ prompt, steps }` (`4–8`). FLUX.2 Klein 4B requires `multipart/form-data` with `prompt`, `width`, `height`, and uses fixed 4-step distilled inference (so we wrap `FormData` in a `Response` for `env.AI.run`).
10. **Q: Why did you remove the Reference Image upload dropzone from the UI?**  
    A: It was a placeholder in the original Lovable template. Rather than simulate unsupported functionality, we honestly keep the UI aligned with verified text-to-image capabilities.
11. **Q: How do style presets work without training separate models?**  
    A: Each preset (`Cinematic`, `Editorial`, `Anime`, `3D Render`, `Product`, `Concept`) maps to a curated prompt modifier appended server-side before invoking the diffusion model.
12. **Q: How do you determine the correct download file extension (`.jpg`/`.png`/`.webp`)?**  
    A: On the server, we inspect the image buffer's **magic bytes** (`FF D8 FF` = JPEG, `89 50 4E 47` = PNG, `RIFF...WEBP` = WebP) instead of trusting headers or hardcoding `.jpg`.

### SQL, DBMS & Transactions
13. **Q: Describe your relational database schema.**  
    A: Five tables linked to `auth.users(id)` with `ON DELETE CASCADE`: `profiles`, `user_credits`, `generations`, `credit_transactions`, and `user_settings`.
14. **Q: How do you prevent race conditions when a user double-clicks Generate?**  
    A: `consume_credits()` runs inside a PostgreSQL transaction using `SELECT balance ... FOR UPDATE`, placing a row-level lock on the user's `user_credits` row until the balance check and subtraction commit.
15. **Q: How do you guarantee a failed generation never double-refunds credits?**  
    A: `refund_credits()` checks `credit_transactions` for an existing refund row matching the same `generation_id` and `reason` before adding credits back — making refunds **idempotent**.
16. **Q: Why maintain a `credit_transactions` table if `user_credits.balance` already exists?**  
    A: It provides an immutable audit ledger recording every bonus, deduction, and refund with `balance_after` — critical for debugging, transparency, and fraud checks.
17. **Q: How does rate limiting work across stateless Cloudflare Workers?**  
    A: Instead of in-memory counters (which reset per Worker isolate), `check_generation_rate_limit()` counts the user's rows in `public.generations` created within the last 60 seconds inside PostgreSQL.
18. **Q: Why do you use `ON DELETE CASCADE` on foreign keys?**  
    A: When a user confirms account deletion (`auth.admin.deleteUser`), PostgreSQL automatically deletes all of their rows across `profiles`, `user_credits`, `generations`, `credit_transactions`, and `user_settings`.

### Cybersecurity & Auth
19. **Q: How do you protect Supabase tables when automatic API access is disabled?**  
    A: We explicitly run `GRANT USAGE ON SCHEMA public TO authenticated, service_role`, `REVOKE ALL` from `anon`, and grant only the exact operations needed per role — plus enable RLS on every table.
20. **Q: How did you stop users from modifying their own generation cost or credit balance?**  
    A: On `user_credits`, `authenticated` only has `SELECT`. On `generations`, `authenticated` only has `SELECT`, `DELETE`, and column-level `GRANT UPDATE (favorite)`. Credit RPCs are revoked from `PUBLIC, anon, authenticated` and granted solely to `service_role`.
21. **Q: How do you verify one user can never see another user's private generated images?**  
    A: Images live in a **private** Storage bucket (`public = false`) under `<user_id>/<gen_id>.<ext>` with folder-scoped RLS policies (`(storage.foldername(name))[1] = auth.uid()::text`). We tested live with two disposable users and confirmed User B received `"Object not found"` on User A's file.
22. **Q: Why validate inputs with Zod on the server if the frontend already validates them?**  
    A: Attackers can bypass the frontend UI with DevTools or `curl`. Server-side validation enforces constraints (`3–1000` chars, valid enums, valid UUIDs) regardless of caller.
23. **Q: What is the difference between `sb_publishable_...` and `sb_secret_...` keys?**  
    A: The publishable key is safe for browser bundles and respects RLS. The secret key bypasses RLS and must live ONLY in server-side runtime secrets (`SUPABASE_SECRET_KEY`).
24. **Q: How did you check that no secret keys leaked into the frontend or Git?**  
    A: Added `.env` to `.gitignore`, verified `git ls-files .env` was empty, scanned Git commit history with `git grep`, scanned `.output/public/assets/*.js`, and verified live HTML responses contained no secret patterns.
25. **Q: How do you prevent open-redirect attacks on `/login?redirect=...`?**  
    A: `safePath()` ensures the redirect target starts with a single `/` and rejects `//` or external URLs, defaulting safely to `/dashboard`.
26. **Q: Why validate `avatar_url` to accept only `https://`?**  
    A: Prevents `javascript:` or insecure `http://` URLs from being stored and rendered inside profile avatars.

### DevOps, Authentication & Debugging
27. **Q: What bug did you fix on `/reset-password`?**  
    A: The original page only checked `#type=recovery&access_token=...` in the URL hash. Supabase v2 uses PKCE (`?code=...`) by default, so we updated it to handle `exchangeCodeForSession(code)`, the `PASSWORD_RECOVERY` auth event, AND legacy hash links.
28. **Q: What is the security advantage of a Cloudflare Workers AI binding (`env.AI`) over an API token?**  
    A: Bindings grant access directly inside Cloudflare's platform without any static secret string that could leak, expire, or need rotation.
29. **Q: Why use `AsyncLocalStorage` in `src/lib/runtime-env.server.ts`?**  
    A: It isolates Cloudflare's per-request `env` bindings safely across concurrent async requests without risking cross-request overwrites in a shared module variable.
30. **Q: How do you handle `bun.lock` vs `package-lock.json` during deployment?**  
    A: Cloudflare auto-detected Lovable's older `bun.lock`, so we explicitly set the build command to `npm ci --no-audit --no-fund && npm run build` so Cloudflare installs the exact synced versions from `package-lock.json`.

---

## 6. Accurate Resume Bullet Points (Copy-Paste Ready)

> Use **only** bullets you feel confident explaining in an interview!

- **FrameForge AI Image Creation** *(Full-Stack Web App | React, TypeScript, SQL/PostgreSQL, Cloudflare Workers AI, Supabase)* — [Live Demo](https://frameforge-ai-image-creation.arpandubey21.workers.dev/) | [GitHub](https://github.com/arpan-deep-dubey/FrameForge-AI-Image-Creation)
  - Built and deployed a serverless AI text-to-image studio on **Cloudflare Workers** integrating **FLUX.1 Schnell** (`1:1`) and **FLUX.2 Klein 4B** (`3:4`, `4:3`, `16:9`, `9:16`) via a token-free server-side **`env.AI` binding**, replacing an initial mock prototype.
  - Designed a hardened **PostgreSQL** schema in **Supabase** with **Row Level Security (RLS)**, explicit least-privilege `GRANT`/`REVOKE` permissions, column-level update locks, and **private Storage** with signed URLs isolating user data.
  - Implemented atomic SQL credit transactions (`SELECT ... FOR UPDATE`), **idempotent auto-refunds** on failed AI requests, and PostgreSQL-backed rate limiting (`6 req/min`) with **Zod** server-side input validation.
  - Delivered email/password authentication, Google OAuth integration, PKCE-compatible password recovery, persisted user settings, JSON data export, confirmed account deletion, and responsive mobile/desktop UI.
  - Verified live across **23 automated Supabase RLS/permission/credit checks**, real Cloudflare Workers AI inference tests (migrating away from a deprecated model caught via HTTP 410), and production deployment security scans.
