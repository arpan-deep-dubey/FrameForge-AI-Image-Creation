# Real authentication for Lumen

Make the login and signup screens actually work: Google sign-in plus email + password, with real sessions and a protected dashboard. The GitHub button is removed for now (it can come back later with a direct Supabase setup).

## What you'll get

- **Continue with Google** — one click, real account creation and sign-in.
- **Email + password** — signup collects full name, email, password; sign-in validates against real accounts.
- **Sessions that persist** — refresh the page and you stay signed in.
- **Protected app area** — dashboard, generate, history, profile and settings require a signed-in user; visitors get bounced to the login page and returned to where they were headed after signing in.
- **Session-aware navbar** — instead of a permanent "Sign in / Get started" pair, signed-in users see their avatar/name with a menu containing Dashboard and Sign out.
- **Profile data** — name and avatar stored per user, shown in the sidebar and profile page.

## Backend

This needs Lovable Cloud (built-in database, auth and user management — no external accounts or setup on your side). I'll enable it as the first step.

- `profiles` table keyed to the auth user: display name, avatar URL, timestamps.
- Row-level security so each person can read and edit only their own profile, with a trigger that creates the profile row automatically at signup.
- Google enabled as a sign-in provider.
- Email confirmation: signup will auto-confirm so accounts work immediately (no inbox round-trip). Say the word if you'd rather require email verification.

## Technical details

- Enable Lovable Cloud, then `supabase--configure_social_auth` for Google.
- Migration: `public.profiles` (id uuid PK referencing auth.users on delete cascade, display_name text, avatar_url text, created_at, updated_at), GRANTs for `authenticated`/`service_role`, RLS enabled, self-scoped select/insert/update policies, and a `handle_new_user` security-definer trigger on `auth.users`.
- Auth surface: rewrite `src/routes/login.tsx` (`AuthShell`) to a real form — `supabase.auth.signUp` / `signInWithPassword`, and `lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin })` for Google. Loading states, inline error messages, and toast feedback via sonner (mount `<Toaster />` in `__root.tsx`). Remove the GitHub button.
- `useAuth` hook + auth context wired through the root route; a single `supabase.auth.onAuthStateChange` subscriber in `__root.tsx` invalidating the router and query cache on identity transitions.
- Move `dashboard`, `generate`, `history`, `profile`, `settings` under `src/routes/_authenticated/` behind the managed gate; keep `/`, `/features`, `/pricing`, `/api`, `/login`, `/signup` public. Internal links and the sidebar update to the new paths (URLs stay the same).
- `Navbar.tsx` renders from session state; sign-out does cancelQueries → clear → signOut → navigate replace.
- `DashboardSidebar.tsx` and `profile.tsx` read the real profile row; credits/generations stay on the existing local studio store (unchanged this round).

## Not included

- GitHub sign-in (removed from the UI).
- Password reset flow — easy to add next if you want it.
- Moving credits/generations from local storage into the database.
