# Real Terms of Service and Privacy Policy pages

## What we're doing

Replace the placeholder `#` footer links for Privacy and Terms with real app-owned pages that match Lumen's cinematic static-page design.

## Pages to create

- `/terms` — Terms of Service
- `/privacy` — Privacy Policy

Both pages will follow the existing static-page pattern used by `/features`, `/pricing`, and `/api`:
- `Navbar` + `Footer` + `MouseGlow` + `Reveal` wrappers
- Hero heading + last-updated date
- Content split into readable glass-card sections numbered with clear headings
- Responsive max-w-3xl centered layout for the legal text
- `head()` metadata with unique titles, descriptions, og:title, og:description, og:type, and twitter:card

## Footer wiring

Update `src/components/site/Footer.tsx` so the Legal column links become real routes:
- `Privacy` → `/privacy`
- `Terms` → `/terms`
- Leave `License` and `Security` as `#` placeholders unless the user asks for them.

## Content guidelines

Write clear, owner-friendly legal copy suitable for a SaaS that generates images through user prompts:
- Terms: service description, user accounts, acceptable use, intellectual property, payments/credits, termination, disclaimer, changes, contact.
- Privacy: what data is collected (account, generations, prompts), how it's used, cookies/analytics, third-party services, data retention, user rights, contact.
Avoid claiming specific compliance certifications unless the user has supplied evidence.

## Verification

After edits, run a production build to confirm the new routes compile and the route tree regenerates correctly.
