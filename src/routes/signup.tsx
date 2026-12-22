import { createFileRoute } from "@tanstack/react-router";
import { AuthShell } from "./login";

type AuthSearch = { redirect?: string };

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account — FrameForge" },
      { name: "description", content: "Start creating cinematic AI images on FrameForge with 50 free credits." },
      { property: "og:title", content: "Create account — FrameForge" },
      { property: "og:image", content: "/og-image.png" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: () => (
    <AuthShell title="Create your studio" subtitle="50 free credits. No card required." mode="signup" />
  ),
});
