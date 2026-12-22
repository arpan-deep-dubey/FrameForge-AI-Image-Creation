import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Wand2, TrendingUp, ArrowUpRight, Download, Heart, Clock, Plus } from "lucide-react";
import { useStudio, studio, downloadImage } from "@/lib/studio-store";
import { GenerationDetailsModal } from "@/components/site/GenerationDetailsModal";
import { BuyCreditsModal } from "@/components/site/BuyCreditsModal";
import { useProfile, displayNameOf } from "@/hooks/useAuth";


export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const credits = useStudio((s) => s.credits);
  const creditsMax = useStudio((s) => s.creditsMax);
  const generations = useStudio((s) => s.generations);
  const prompts = useStudio((s) => s.prompts);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [buyOpen, setBuyOpen] = useState(false);
  const { user, profile } = useProfile();
  const selected = generations.find((g) => g.id === selectedId) ?? null;


  const favCount = generations.filter((g) => g.favorite).length;
  const recent = generations.slice(0, 8);

  const stats = [
    { label: "Credits left", value: credits.toLocaleString(), trend: `${Math.round((credits / creditsMax) * 100)}%` },
    { label: "Generations", value: generations.length.toString(), trend: "All time" },
    { label: "Favorites", value: favCount.toString(), trend: "Saved" },
    { label: "Plan", value: "Pro", trend: "Active" },
  ];

  return (
    <DashboardShell title="Studio" subtitle={`Welcome back, ${displayNameOf(user, profile)}.`}>
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl p-5 glass"
          >
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-display text-3xl font-semibold">{s.value}</span>
              <span className="text-xs text-primary flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {s.trend}</span>
            </div>
            {s.label === "Credits left" && (
              <button
                onClick={() => setBuyOpen(true)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1 text-[11px] py-1.5 rounded-md bg-gradient-to-b from-crimson to-primary font-medium hover:brightness-110 transition"
              >
                <Plus className="h-3 w-3" /> Buy credits
              </button>
            )}
          </motion.div>
        ))}

      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <Link
          to="/generate"
          className="lg:col-span-2 relative overflow-hidden rounded-2xl p-8 glass glow-crimson group"
        >
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-crimson/30 blur-3xl group-hover:bg-crimson/50 transition" />
          <div className="relative">
            <Wand2 className="h-8 w-8 text-primary mb-4" />
            <h2 className="font-display text-3xl font-semibold">Start a new generation</h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-md">Describe your vision and Lumen v4 will render it in seconds.</p>
            <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
              Open generator <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
        </Link>
        <div className="rounded-2xl p-6 glass">
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
            <Clock className="h-3 w-3" /> Prompt history
          </p>
          {prompts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No prompts yet. Generate to build history.</p>
          ) : (
            <ul className="space-y-3">
              {prompts.slice(0, 6).map((p) => (
                <li key={p}>
                  <Link
                    to="/generate"
                    onClick={() => studio.setDraftPrompt(p)}
                    className="text-sm text-muted-foreground hover:text-foreground block truncate"
                    title={p}
                  >
                    <span className="text-primary/60 mr-2">›</span>{p}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xl font-semibold">Recent generations</h3>
        <Link to="/history" className="text-sm text-muted-foreground hover:text-foreground">See all →</Link>
      </div>
      {recent.length === 0 ? (
        <div className="rounded-2xl p-10 glass text-center text-sm text-muted-foreground">
          Nothing yet — <Link to="/generate" className="text-primary">create your first image</Link>.
        </div>
      ) : (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recent.map((g, i) => (
          <motion.button
            type="button"
            key={g.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => setSelectedId(g.id)}
            className="group relative aspect-square rounded-2xl overflow-hidden glass text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <img src={g.src} alt={g.prompt} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
            <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 opacity-0 group-hover:opacity-100 transition">
              <p className="text-[10px] text-white/80 line-clamp-2 flex-1">{g.prompt}</p>
              <div className="flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); studio.toggleFavorite(g.id); }}
                  aria-label={g.favorite ? "Unfavorite" : "Favorite"}
                  className={`h-8 w-8 rounded-lg glass grid place-items-center hover:text-primary ${g.favorite ? "text-primary" : ""}`}
                >
                  <Heart className="h-3.5 w-3.5" fill={g.favorite ? "currentColor" : "none"} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); downloadImage(g.src, `lumen-${g.id}.jpg`); }}
                  aria-label="Download"
                  className="h-8 w-8 rounded-lg glass grid place-items-center hover:text-primary"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            {g.favorite && (
              <div className="absolute top-2 right-2 h-6 w-6 rounded-full glass grid place-items-center text-primary">
                <Heart className="h-3 w-3" fill="currentColor" />
              </div>
            )}
          </motion.button>
        ))}
      </div>
      )}
      <GenerationDetailsModal generation={selected} onClose={() => setSelectedId(null)} />
      <BuyCreditsModal open={buyOpen} onClose={() => setBuyOpen(false)} />

    </DashboardShell>
  );
}
