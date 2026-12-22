import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { Copy, Terminal, Zap, Shield, Check } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/api")({
  component: ApiPage,
  head: () => ({
    meta: [
      { title: "Architecture & API — FrameForge" },
      {
        name: "description",
        content: "How FrameForge keeps Cloudflare Workers AI keys secure with server-side RPCs and Supabase RLS.",
      },
      { property: "og:title", content: "Architecture & API — FrameForge" },
      { property: "og:image", content: "/og-image.png" },
    ],
  }),
});

const code = `// Server-side Cloudflare Workers AI call (src/lib/cloudflare-ai.server.ts)
const output = await env.AI.run(
  "@cf/black-forest-labs/flux-1-schnell",
  {
    prompt: "A cinematic portrait, crimson rim light",
    steps: 4,
  }
);

// Image bytes are saved to a private Supabase Storage bucket
// scoped to the authenticated user's ID (<user_id>/<gen_id>.jpg).`;

function ApiPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <section className="pt-40 pb-24">
        <div className="mx-auto max-w-7xl px-6 grid gap-16 lg:grid-cols-2 items-center">
          <Reveal>
            <div>
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">
                Server Architecture
              </p>
              <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">
                AI keys stay <span className="text-gradient">server-side.</span>
              </h1>
              <p className="mt-6 text-muted-foreground">
                FrameForge runs every text-to-image call inside an authenticated TanStack Start server function backed by Cloudflare Workers AI and PostgreSQL Row Level Security.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  {
                    icon: Zap,
                    t: "Cloudflare Workers AI Binding",
                    d: "Uses env.AI.run() directly on Cloudflare's free tier.",
                  },
                  {
                    icon: Shield,
                    t: "Atomic SQL Credits & RLS",
                    d: "PostgreSQL locks balances and auto-refunds failed requests.",
                  },
                  {
                    icon: Terminal,
                    t: "Public REST SDK (Planned)",
                    d: "API keys for external apps are not enabled yet.",
                  },
                ].map((x) => (
                  <div key={x.t} className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg glass grid place-items-center shrink-0">
                      <x.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{x.t}</div>
                      <div className="text-xs text-muted-foreground">{x.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-2xl glass overflow-hidden glow-crimson">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
                  <span className="ml-3 text-xs text-muted-foreground">cloudflare-ai.server.ts</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                >
                  {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                </button>
              </div>
              <pre className="p-6 text-xs leading-relaxed overflow-x-auto">
                <code className="font-mono text-muted-foreground">{code}</code>
              </pre>
            </div>
          </Reveal>
        </div>
      </section>
      <Footer />
    </div>
  );
}
