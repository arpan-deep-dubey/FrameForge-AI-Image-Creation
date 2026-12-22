import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

export const Route = createFileRoute("/pricing")({
  component: Pricing,
  head: () => ({
    meta: [
      { title: "Pricing — FrameForge" },
      { name: "description", content: "Simple, honest pricing for creators and studios using FrameForge." },
      { property: "og:title", content: "Pricing — FrameForge" },
      { property: "og:image", content: "/og-image.png" },
    ],
  }),
});

const tiers = [
  { name: "Free", price: { m: 0, y: 0 }, desc: "For exploring the studio.", features: ["50 credits / month", "Standard queue", "1024px images", "Personal use"], cta: "Start free" },
  { name: "Pro", price: { m: 19, y: 15 }, desc: "For serious creators.", features: ["2,500 credits / month", "Priority generation", "4K upscaling", "Commercial license", "All styles + presets"], cta: "Go Pro", featured: true },
  { name: "Enterprise", price: null, desc: "For studios and teams.", features: ["Unlimited seats", "Custom models", "API + SSO", "Dedicated support", "SOC 2 & DPA"], cta: "Talk to sales" },
];

function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <section className="pt-40 pb-32">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Pricing</p>
              <h1 className="font-display text-5xl md:text-7xl font-semibold tracking-tight">
                One plan away from your <span className="text-gradient">best work.</span>
              </h1>
              <div className="mt-10 inline-flex items-center gap-1 p-1 rounded-full glass text-sm">
                <button onClick={() => setYearly(false)} className={`px-4 py-1.5 rounded-full transition ${!yearly ? "bg-primary" : "text-muted-foreground"}`}>Monthly</button>
                <button onClick={() => setYearly(true)} className={`px-4 py-1.5 rounded-full transition ${yearly ? "bg-primary" : "text-muted-foreground"}`}>
                  Yearly <span className="text-[10px] ml-1">-20%</span>
                </button>
              </div>
            </div>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {tiers.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.08}>
                <motion.div whileHover={{ y: -6 }} className={`relative rounded-3xl p-8 h-full flex flex-col ${t.featured ? "glass glow-crimson bg-gradient-to-b from-crimson/10 to-transparent" : "glass"}`}>
                  {t.featured && <span className="absolute -top-3 left-6 text-[10px] px-2.5 py-1 rounded-full bg-gradient-to-r from-crimson to-primary font-medium uppercase tracking-wider">Most popular</span>}
                  <h3 className="font-display text-2xl font-semibold">{t.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{t.desc}</p>
                  <div className="mt-6">
                    {t.price ? (
                      <div className="flex items-baseline gap-1">
                        <span className="font-display text-5xl font-semibold">${yearly ? t.price.y : t.price.m}</span>
                        <span className="text-sm text-muted-foreground">/mo</span>
                      </div>
                    ) : (
                      <div className="font-display text-4xl font-semibold">Custom</div>
                    )}
                  </div>
                  <ul className="mt-6 space-y-3 flex-1">
                    {t.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/signup" className={`mt-8 inline-flex items-center justify-center py-3 rounded-xl text-sm font-medium transition ${t.featured ? "bg-gradient-to-b from-crimson to-primary hover:brightness-110" : "glass hover:text-primary"}`}>
                    {t.cta}
                  </Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
