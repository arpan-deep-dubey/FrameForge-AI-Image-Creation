import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { Copy, Terminal, Zap, Shield } from "lucide-react";

export const Route = createFileRoute("/api")({
  component: ApiPage,
  head: () => ({
    meta: [
      { title: "API — Lumen" },
      { name: "description", content: "Build with Lumen — REST and streaming endpoints, SDKs, and generous rate limits." },
    ],
  }),
});

const code = `import { Lumen } from "@lumen/sdk";

const lumen = new Lumen(process.env.LUMEN_API_KEY);

const image = await lumen.generate({
  prompt: "A cinematic portrait, crimson rim light",
  style: "cinematic",
  aspect: "3:4",
});

console.log(image.url);`;

function ApiPage() {
  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <section className="pt-40 pb-24">
        <div className="mx-auto max-w-7xl px-6 grid gap-16 lg:grid-cols-2 items-center">
          <Reveal>
            <div>
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Developer platform</p>
              <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">
                Ship AI images with <span className="text-gradient">three lines.</span>
              </h1>
              <p className="mt-6 text-muted-foreground">
                Production-grade REST and streaming endpoints. TypeScript and Python SDKs. Predictable pricing, zero cold starts.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  { icon: Zap, t: "99.99% uptime SLA", d: "Multi-region, always-on." },
                  { icon: Shield, t: "SOC 2 Type II", d: "Enterprise-ready security posture." },
                  { icon: Terminal, t: "Streaming + webhooks", d: "Real-time progress and completion." },
                ].map((x) => (
                  <div key={x.t} className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg glass grid place-items-center shrink-0"><x.icon className="h-4 w-4 text-primary" /></div>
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
                  <span className="ml-3 text-xs text-muted-foreground">generate.ts</span>
                </div>
                <button className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><Copy className="h-3 w-3" /> Copy</button>
              </div>
              <pre className="p-6 text-xs leading-relaxed overflow-x-auto"><code className="font-mono text-muted-foreground">{code}</code></pre>
            </div>
          </Reveal>
        </div>
      </section>
      <Footer />
    </div>
  );
}
