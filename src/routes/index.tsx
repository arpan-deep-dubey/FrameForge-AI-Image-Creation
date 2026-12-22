import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Layers, Image as ImageIcon, Wand2, ShieldCheck, Coins, Check, ChevronDown, Star } from "lucide-react";
import { useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { draftStore } from "@/lib/studio-store";
import s1 from "@/assets/showcase-1.jpg";
import s2 from "@/assets/showcase-2.jpg";
import s3 from "@/assets/showcase-3.jpg";
import s4 from "@/assets/showcase-4.jpg";
import s5 from "@/assets/showcase-5.jpg";
import s6 from "@/assets/showcase-6.jpg";

export const Route = createFileRoute("/")({ component: Landing });

const gallery = [
  { src: s1, prompt: "Cinematic portrait, neon red rim light", h: "row-span-2" },
  { src: s2, prompt: "Floating cyberpunk citadel at dusk", h: "" },
  { src: s3, prompt: "Liquid chrome sculpture study", h: "" },
  { src: s4, prompt: "Bioluminescent forest, twilight", h: "row-span-2" },
  { src: s5, prompt: "Astronaut adrift, crimson nebula", h: "" },
  { src: s6, prompt: "Alpha wolf, teal moonlight", h: "" },
];

function Landing() {
  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <Hero />
      <Marquee />
      <Features />
      <Showcase />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}

function Hero() {
  const [prompt, setPrompt] = useState("A cinematic portrait of a warrior queen at dusk, crimson mist...");
  return (
    <section className="relative pt-32 pb-24">
      <div aria-hidden className="absolute inset-0 grid-bg" />
      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted-foreground mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-glow" />
            New — FrameForge AI model is live
          </div>
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-semibold leading-[0.95] tracking-tight">
            Imagine anything.
            <br />
            <span className="text-gradient animate-gradient">Render everything.</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
            FrameForge is a cinematic AI image studio. Turn a sentence into gallery-grade visuals in seconds — with the depth, grain, and mood of real film.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 max-w-3xl mx-auto"
        >
          <div className="relative rounded-2xl glass p-2 glow-crimson">
            <div className="flex items-center gap-2 p-2">
              <Wand2 className="h-4 w-4 text-primary shrink-0 ml-2" />
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                placeholder="Describe your vision..."
              />
              <Link
                to="/generate"
                onClick={() => draftStore.set({ prompt })}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 transition"
              >
                Generate <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
            {["Cinematic", "Anime", "Product", "Editorial", "3D"].map((s) => (
              <button key={s} className="px-3 py-1 rounded-full glass hover:text-foreground transition">{s}</button>
            ))}
          </div>
        </motion.div>

        {/* Floating showcase */}
        <div className="relative mt-20 h-[420px] hidden md:block">
          {[
            { src: s1, x: "left-[8%]", y: "top-4", r: "-rotate-6", d: 0 },
            { src: s2, x: "left-[26%]", y: "top-20", r: "rotate-3", d: 0.1 },
            { src: s3, x: "left-1/2 -translate-x-1/2", y: "top-0", r: "rotate-0", d: 0.2 },
            { src: s4, x: "right-[26%]", y: "top-20", r: "-rotate-3", d: 0.3 },
            { src: s5, x: "right-[8%]", y: "top-4", r: "rotate-6", d: 0.4 },
          ].map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 60, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.6 + c.d, duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute ${c.x} ${c.y} ${c.r} w-52 aspect-[3/4] rounded-2xl overflow-hidden glass animate-float`}
              style={{ animationDelay: `${i * 0.4}s`, boxShadow: "0 30px 80px -20px oklch(0 0 0 / 0.6)" }}
            >
              <img src={c.src} alt="" className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-x-0 bottom-0 p-2 text-[10px] bg-gradient-to-t from-black/80 to-transparent">
                FrameForge AI
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const logos = ["ATLAS", "NORTHWIND", "OBSCURA", "MERIDIAN", "AXIOM", "PARALLAX", "HELIOS"];
  return (
    <section className="py-12 border-y border-border/60">
      <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-6">
        Trusted by studios and teams shaping culture
      </p>
      <div className="relative overflow-hidden">
        <div className="flex gap-16 animate-[shimmer_25s_linear_infinite] whitespace-nowrap justify-around">
          {[...logos, ...logos].map((l, i) => (
            <span key={i} className="font-display text-xl tracking-[0.3em] text-muted-foreground/60">{l}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Zap, title: "Lightning fast", desc: "Sub-3-second generations on our latest inference stack. No queues, no waiting." },
  { icon: ImageIcon, title: "HD, then 4K", desc: "Ship crisp 1024px previews and upscale to gallery-ready 4K in one click." },
  { icon: Layers, title: "Every style", desc: "Cinematic, anime, editorial, 3D, product — 40+ tuned presets built with real artists." },
  { icon: Sparkles, title: "AI upscaling", desc: "Detail-preserving upscaler that finishes hair, skin, and micro-textures cleanly." },
  { icon: Wand2, title: "Prompt enhance", desc: "Turn a napkin idea into a director's brief. Optional, always yours to edit." },
  { icon: ShieldCheck, title: "Commercial use", desc: "Every image on Pro and above is yours to use commercially. Zero attribution." },
  { icon: Coins, title: "Fair credits", desc: "One transparent credit system. Never pay for a failed generation, ever." },
];

function Features() {
  return (
    <section id="features" className="py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Built to render</p>
            <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
              A studio in the shape of a{" "}
              <span className="text-gradient">single window.</span>
            </h2>
          </div>
        </Reveal>
        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <div className="group relative h-full rounded-2xl p-6 glass hover:-translate-y-1 transition-all duration-500 overflow-hidden">
                <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-crimson/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center mb-4 group-hover:glow-crimson transition">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section className="py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="flex items-end justify-between flex-wrap gap-6 mb-12">
            <div>
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">The gallery</p>
              <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight max-w-xl">
                Made with FrameForge. <span className="text-gradient">This week.</span>
              </h2>
            </div>
            <Link to="/generate" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
              Explore trending <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[220px] gap-4">
          {gallery.map((g, i) => (
            <Reveal key={i} delay={i * 0.06} className={g.h}>
              <div className="group relative h-full w-full rounded-2xl overflow-hidden glass">
                <img src={g.src} alt={g.prompt} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute inset-x-0 bottom-0 p-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <p className="text-xs text-white/90 line-clamp-2">"{g.prompt}"</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const tiers = [
  { name: "Free", price: { m: 0, y: 0 }, desc: "For exploring the studio.", features: ["50 credits / month", "Standard queue", "1024px images", "Personal use"], cta: "Start free" },
  { name: "Pro", price: { m: 19, y: 15 }, desc: "For serious creators.", features: ["2,500 credits / month", "Priority generation", "4K upscaling", "Commercial license", "All styles + presets"], cta: "Go Pro", featured: true },
  { name: "Enterprise", price: null, desc: "For studios and teams.", features: ["Unlimited seats", "Custom models", "API + SSO", "Dedicated support", "SOC 2 & DPA"], cta: "Talk to sales" },
];

function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <section id="pricing" className="py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Pricing</p>
            <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
              One plan away from your <span className="text-gradient">best work.</span>
            </h2>
            <div className="mt-8 inline-flex items-center gap-1 p-1 rounded-full glass text-sm">
              <button onClick={() => setYearly(false)} className={`px-4 py-1.5 rounded-full transition ${!yearly ? "bg-primary" : "text-muted-foreground"}`}>Monthly</button>
              <button onClick={() => setYearly(true)} className={`px-4 py-1.5 rounded-full transition ${yearly ? "bg-primary" : "text-muted-foreground"}`}>
                Yearly <span className="text-[10px] ml-1 text-primary-foreground/80">-20%</span>
              </button>
            </div>
          </div>
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tiers.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -6 }}
                className={`relative rounded-3xl p-8 h-full flex flex-col ${
                  t.featured ? "glass glow-crimson bg-gradient-to-b from-crimson/10 to-transparent" : "glass"
                }`}
              >
                {t.featured && (
                  <span className="absolute -top-3 left-6 text-[10px] px-2.5 py-1 rounded-full bg-gradient-to-r from-crimson to-primary font-medium uppercase tracking-wider">
                    Most popular
                  </span>
                )}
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
                <Link
                  to="/signup"
                  className={`mt-8 inline-flex items-center justify-center py-3 rounded-xl text-sm font-medium transition ${
                    t.featured ? "bg-gradient-to-b from-crimson to-primary hover:brightness-110" : "glass hover:text-primary"
                  }`}
                >
                  {t.cta}
                </Link>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  { name: "Iris Nakamura", role: "Art Director, OBSCURA", body: "FrameForge replaced three tools in our pipeline. The output is genuinely film-grade — grain, depth, all of it.", stars: 5 },
  { name: "Marco Bellini", role: "Founder, PARALLAX", body: "The prompt enhancer alone saved us hours a week. Our team ships mood boards in the morning now.", stars: 5 },
  { name: "Sasha Volkov", role: "Photographer", body: "I use FrameForge to plan shoots. It's the fastest way from an idea to a shareable frame I've ever used.", stars: 5 },
];

function Testimonials() {
  return (
    <section className="py-32">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Loved by makers</p>
            <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
              The room where great <span className="text-gradient">work gets made.</span>
            </h2>
          </div>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <motion.div whileHover={{ y: -4 }} className="h-full rounded-2xl p-6 glass">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed">"{t.body}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-crimson to-primary grid place-items-center font-medium text-sm">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const faqs = [
  { q: "How does the credit system work?", a: "Every generation uses credits based on resolution and mode. Failed generations are always free. Unused credits roll over on Pro." },
  { q: "Can I use FrameForge commercially?", a: "Yes. On Pro and Enterprise, every image is yours to use commercially with no attribution required." },
  { q: "Do you train on my prompts or images?", a: "Never. Your prompts and outputs are private by default and never used to train our models." },
  { q: "Is there an API?", a: "Yes — REST and streaming endpoints, generous rate limits, and SDKs for TypeScript and Python." },
  { q: "Can I cancel anytime?", a: "Anytime. Your plan stays active until the end of the billing period, no questions." },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="py-32">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal>
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">FAQ</p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold tracking-tight">Everything, briefly.</h2>
          </div>
        </Reveal>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <Reveal key={i} delay={i * 0.05}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full text-left rounded-2xl glass overflow-hidden"
              >
                <div className="flex items-center justify-between p-5">
                  <span className="font-medium">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 transition-transform ${open === i ? "rotate-180 text-primary" : ""}`} />
                </div>
                <motion.div
                  initial={false}
                  animate={{ height: open === i ? "auto" : 0, opacity: open === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-muted-foreground">{f.a}</p>
                </motion.div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="py-32">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <div className="relative rounded-[2rem] overflow-hidden glass glow-crimson p-12 md:p-20 text-center">
            <div className="absolute inset-0 grid-bg opacity-40" />
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-64 w-96 bg-crimson/40 blur-[100px]" />
            <div className="relative">
              <h2 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
                Your next <span className="text-gradient">masterpiece</span> is one prompt away.
              </h2>
              <p className="mt-4 text-muted-foreground max-w-lg mx-auto">
                Sign up in 30 seconds. First 50 credits on us.
              </p>
              <Link
                to="/signup"
                className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 transition"
              >
                Create your account <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
