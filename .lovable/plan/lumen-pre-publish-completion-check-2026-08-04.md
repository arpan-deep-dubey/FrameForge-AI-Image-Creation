# Lumen — Pre-publish completion check

## Current state: ~85% publish-ready

### What is complete and working

- **Landing page** (`/`): Hero, feature grid, masonry gallery, pricing toggle, testimonials, FAQ, CTA — all animated and responsive.
- **Authentication** (real, not mock):
  - Email + password signup/sign-in.
  - Google OAuth via Lovable Cloud.
  - Persistent sessions, protected routes under `/_authenticated/`.
  - `profiles` table with RLS + auto-create trigger.
- **Dashboard** (`/dashboard`): live credits, generation count, favorites, prompt history, recent creations grid, generation details modal, buy-credits modal.
- **Generate** (`/generate`): prompt input, style/aspect selectors, mock generation with credit deduction, favorite/download actions.
- **Profile** (`/profile`): editable display name + avatar URL, reads real user email.
- **Navigation**: session-aware navbar and sidebar with sign-out.
- **Static pages**: `/features`, `/pricing`, `/api` (marketing content).
- **Design system**: dark cinematic UI, glassmorphism, Tailwind v4 tokens, framer-motion reveals.
- **No critical security findings** currently flagged, but the Supabase/connector scans are stale.

### What is still placeholder / not wired

1. **History page (`/history`) shows static seed images**, not the real generations saved in the studio store. It also lacks working favorite/download and the search/filter does nothing.
2. **Generate output is mocked** — it cycles 4 showcase images instead of calling an image model. For a true SaaS this needs a real inference integration (Lovable AI Gateway or external API).
3. **Settings page toggles are local-only** and reset on refresh; they are not persisted to the profile/backend.
4. **Buy credits is demo-only** — instant local top-up, no real payment. (You already chose this path; fine for launch MVP.)
5. **Footer social/company/legal links** are mostly `#` placeholders.
6. **Password reset flow is missing** — real email auth should have `/reset-password`.
7. **Security scans are stale** (last run 31 Jul / 4 Jul). Should re-run before publishing.

### Minimum blockers to publish successfully

- Fix `/history` so it reads from `studio-store` and matches the dashboard's "Recent generations" behavior.
- Add `/reset-password` public route so users can recover accounts.
- Re-run security scan and confirm no new critical findings.
- Run a production build (`vite build`) to catch any hidden errors.

### Optional polish (can ship after launch)

- Persist settings toggles to the profile table.
- Replace mock generation with real image inference.
- Wire real Stripe/checkout for credits.
- Add real footer links/pages (Privacy, Terms, etc.).

## Recommended next step

Approve this plan and I'll fix the history page, add password reset, run the security scan, and verify the build so you can publish.