import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { Zap, Layers, Image as ImageIcon, Wand2, ShieldCheck, Coins, Sparkles } from "lucide-react";

export const Route = createFileRoute("/features")({
  component: Features,
  head: () => ({
    meta: [
      { title: "Features — FrameForge" },
      { name: "description", content: "Everything FrameForge ships: real FLUX image generation, style presets, aspect ratios, and private storage." },
      { property: "og:title", content: "Features — FrameForge" },
      { property: "og:image", content: "/og-image.png" },
    ],
  }),
});

const features = [
  { icon: Zap, title: "Lightning fast", desc: "Sub-3-second generations on our latest inference stack." },
  { icon: ImageIcon, title: "HD, then 4K", desc: "Ship crisp 1024px previews and upscale to gallery-ready 4K." },
  { icon: Layers, title: "Every style", desc: "40+ tuned presets built with real artists." },
  { icon: Sparkles, title: "AI upscaling", desc: "Detail-preserving upscaler for skin, hair, and micro-textures." },
  { icon: Wand2, title: "Prompt enhance", desc: "Turn a napkin idea into a director's brief." },
  { icon: ShieldCheck, title: "Commercial use", desc: "Every image on Pro and above is yours to use commercially." },
  { icon: Coins, title: "Fair credits", desc: "Never pay for a failed generation." },
];

function Features() {
  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <section className="pt-40 pb-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Features</p>
              <h1 className="font-display text-5xl md:text-7xl font-semibold tracking-tight">
                Built to <span className="text-gradient">render</span>.
              </h1>
              <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
                Every tool a modern studio needs — nothing you don't. Explore what makes FrameForge the default choice for teams shipping visuals every day.
              </p>
            </div>
          </Reveal>

          <div className="mt-20 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <div className="group h-full rounded-2xl p-6 glass hover:-translate-y-1 transition-all duration-500">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center mb-4 group-hover:glow-crimson transition">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
