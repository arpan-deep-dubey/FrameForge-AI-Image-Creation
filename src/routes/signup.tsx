import { createFileRoute } from "@tanstack/react-router";
import { AuthShell } from "./login";

type AuthSearch = { redirect?: string };

export const Route = createFileRoute("/signup")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: () => (
    <AuthShell title="Create your studio" subtitle="50 free credits. No card required." mode="signup" />
  ),
});
