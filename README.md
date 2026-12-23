# FrameForge AI Image Creation

A full-stack cinematic AI text-to-image studio built with **React 19**, **TanStack Start**, **Cloudflare Workers AI** (`FLUX.1 Schnell` & `FLUX.2 Klein 4B`), and **Supabase** (PostgreSQL, Auth, Row Level Security, and private Storage).

> **Live Demo:** https://frameforge-ai-image-creation.arpandubey21.workers.dev/  
> **100% Free-Tier Friendly:** Deployed on Cloudflare Workers Free (10,000 Neurons/day) + Supabase Free tier with zero paid billing required.

---

## Features

- **Real AI Text-to-Image Generation** (server-side via Cloudflare Workers AI):
  - **`1:1` (1024×1024):** `@cf/black-forest-labs/flux-1-schnell` with adjustable diffusion steps (`4`, `6`, `8`)
  - **`3:4` (`768×1024`), `4:3` (`1024×768`), `16:9` (`1024×576`), `9:16` (`576×1024`):** `@cf/black-forest-labs/flux-2-klein-4b` (fixed 4-step distilled inference, `multipart/form-data`)
  - **6 Style Presets:** Cinematic, Editorial, Anime, 3D Render, Product, Concept
- **Authentication & Protected Routes:**
  - Email/password sign-up & sign-in (Supabase Auth)
  - Google OAuth integration
  - Password recovery supporting both PKCE (`?code=`) and legacy hash recovery links
  - Protected studio routes (`/dashboard`, `/generate`, `/history`, `/profile`, `/settings`)
- **Secure SQL Credit System & Rate Limiting:**
  - **50 free credits** granted automatically on signup via PostgreSQL trigger
  - **4 credits per image** deducted atomically with row-level locking (`SELECT ... FOR UPDATE`)
  - **Automatic idempotent refund** if AI generation or Storage upload fails (no double refunds)
  - SQL-backed rate limit (`6` requests per `60` seconds per user)
  - Immutable `credit_transactions` audit ledger
- **Private Storage & Gallery:**
  - Images saved in a private Supabase Storage bucket (`generations`) scoped to `<user_id>/<id>.<ext>`
  - Served via short-lived (1-hour) signed URLs
  - Dynamic file extension detection via magic bytes (`.jpg`, `.png`, `.webp`)
  - Search, style/favorites filters, favorites toggle, regeneration (carries prompt + style + aspect ratio), and deletion
- **Profile, Settings & Privacy:**
  - HTTPS-validated avatar URLs & real plan display
  - Persisted notification/privacy settings in SQL
  - One-click JSON account data export
  - Confirmed permanent account deletion (`DELETE` prompt)
- **Dark Luxury Responsive UI:**
  - Preserves crimson glassmorphism design, Framer Motion animations, and adds a mobile slide-out navigation drawer

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript, Tailwind CSS v4, Radix UI / shadcn-ui, Framer Motion, Lucide Icons, Sonner |
| Routing & Full-Stack Server | TanStack Start, TanStack Router (file-based), TanStack React Query, Vite 8, Nitro 3 |
| Validation | Zod (runtime server & client validation) |
| Database, Auth & Storage | Supabase (PostgreSQL, Row Level Security, Triggers, Private Storage, Auth) |
| AI Image Generation | Cloudflare Workers AI (`env.AI` binding in production; REST fallback for local dev) |
| Deployment | Cloudflare Workers (`wrangler.jsonc`, `nodejs_compat`) |

See [TECHNOLOGIES.md](./TECHNOLOGIES.md) for beginner-friendly explanations and interview Q&A for every technology used.

---

## System Architecture

```mermaid
flowchart LR
  U["User Browser (React 19 + TanStack Router)"]
  S["TanStack Start Server Function (Cloudflare Worker)"]
  DB["Supabase PostgreSQL (RLS + Atomic RPCs)"]
  ST["Supabase Private Storage (generations bucket)"]
  AI["Cloudflare Workers AI (env.AI Binding)"]

  U -->|"JWT Bearer + Prompt/Style/Ratio"| S
  S -->|"Verify JWT + Check Rate Limit"| DB
  S -->|"Atomic consume_credits (FOR UPDATE)"| DB
  S -->|"env.AI.run() (FLUX.1 / FLUX.2 Klein 4B)"| AI
  AI -->|"JPEG/PNG/WEBP Bytes"| S
  S -->|"Upload to <user_id>/<id>.<ext>"| ST
  S -->|"Signed URL (1h) + Balance"| U
  S -.->|"On Error: refund_credits()"| DB
```

---

## Database Structure (`supabase/migrations/`)

Run all 3 migrations in exact order inside Supabase **SQL Editor**:

1. `20260731074541_95d19b35-3c53-4e31-b361-444622ac0cf5.sql` — `profiles` table, RLS, `set_updated_at()`, `handle_new_user()` trigger
2. `20260731074602_149dafe7-ba9d-41f5-ac24-468d9a3d64c1.sql` — revokes API execution of `handle_new_user()`
3. `20261222000000_frameforge_core.sql` — explicit `USAGE ON SCHEMA public` grants, least-privilege revokes, `user_credits`, `generations` (column-level `UPDATE (favorite)`), `credit_transactions`, `user_settings`, private `generations` bucket, signup trigger (50 free credits), and `service_role`-only RPC functions:
   - `consume_credits(p_user_id, p_amount, p_generation_id, p_reason)`
   - `refund_credits(p_user_id, p_amount, p_generation_id, p_reason)`
   - `check_generation_rate_limit(p_user_id, p_window_seconds, p_max_requests)`

---

## Local Setup & Installation

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/arpan-deep-dubey/FrameForge-AI-Image-Creation.git
cd FrameForge-AI-Image-Creation
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```env
VITE_SUPABASE_PROJECT_ID=your-supabase-project-ref
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

SUPABASE_PROJECT_ID=your-supabase-project-ref
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...

# Local dev REST fallback (production uses the env.AI binding with NO token required)
CLOUDFLARE_ACCOUNT_ID=your-32-char-account-id
CLOUDFLARE_API_TOKEN=your-workers-ai-token
```

### 3. Run Locally
```bash
npm run dev
```

### 4. Type Check & Production Build
```bash
npx tsc --noEmit
npm run build
```

---

## Deployment (Cloudflare Workers — Free Tier)

> **Why not GitHub Pages?** GitHub Pages only serves static HTML/CSS/JS files. FrameForge requires server-side execution to verify JWTs, hold `SUPABASE_SECRET_KEY`, run Cloudflare Workers AI privately, and create signed Storage URLs.

### Deploy Steps
1. Build produces `.output/public` + `.output/server/index.mjs` + `.output/server/wrangler.json` (with `"ai": { "binding": "AI" }` already configured from `wrangler.jsonc`).
2. Add your production secrets to Cloudflare Workers (**never** in Git):
   - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
   - Build-time env vars: `VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Deploy via `npx wrangler deploy` or Cloudflare Workers GitHub integration.
4. Update **Supabase → Authentication → URL Configuration** (`Site URL` + `Redirect URLs`) and Google OAuth Authorized Origins with your live `*.workers.dev` URL.

> **Free-Tier Tip:** Supabase Free projects automatically pause after ~7 days of inactivity. Click **Restore project** in your Supabase Dashboard before demos or interviews!

---

## Security Highlights

- **Zero Lovable Runtime Dependencies:** Runs independently on standard Vite + TanStack Start + Nitro + Supabase + Cloudflare Workers.
- All private keys (`SUPABASE_SECRET_KEY`, `CLOUDFLARE_API_TOKEN`) stay strictly server-side.
- Production AI uses Cloudflare's native **`env.AI` binding** (no static AI token that could expire or leak).
- Every database table enables Row Level Security (RLS) with explicit `GRANT`/`REVOKE` permissions (compatible with Supabase projects where automatic API access is disabled).
- Client users cannot update credit balances, tamper with generation cost/status, call credit RPCs, or view another user's private Storage images.
- Built-in secret scanning verified zero credentials committed to Git or bundled into `.output/public/assets/*.js`.
