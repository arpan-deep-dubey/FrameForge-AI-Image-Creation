import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Heart, Search, Wand2, Trash2, AlertCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { downloadImage } from "@/lib/studio-store";
import { STYLE_PRESETS } from "@/lib/generation-config";
import { useDeleteGeneration, useStudioOverview, useToggleFavorite } from "@/hooks/useStudioData";
import { GenerationDetailsModal } from "@/components/site/GenerationDetailsModal";

export const Route = createFileRoute("/_authenticated/history")({ component: History });

const filters = ["All", "Favorites", ...STYLE_PRESETS];

function History() {
  const { data: overview, isLoading, error } = useStudioOverview();
  const toggleFav = useToggleFavorite();
  const deleteGen = useDeleteGeneration();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const generations = overview?.generations ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return generations.filter((g) => {
      const matchesQuery = !q || g.prompt.toLowerCase().includes(q);
      const matchesFilter =
        filter === "All" ||
        (filter === "Favorites" && g.favorite) ||
        g.style === filter;
      return matchesQuery && matchesFilter;
    });
  }, [generations, query, filter]);

  const selected = generations.find((g) => g.id === selectedId) ?? null;

  return (
    <DashboardShell title="My creations" subtitle="Everything you've created — stored securely in your account.">
      {error && (
        <div className="mb-6 rounded-2xl p-4 border border-destructive/40 bg-destructive/10 text-sm text-destructive flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error instanceof Error ? error.message : "Could not load generation history."}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 mb-8">
        <div className="flex items-center gap-2 rounded-xl glass px-3 py-2 flex-1 min-w-[200px] max-w-sm">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts..."
            className="bg-transparent outline-none text-sm flex-1"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {filters.map((f) => (
            <button
              type="button"
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs rounded-full transition ${
                filter === f ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl glass animate-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-12 glass text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center mb-4">
            <Wand2 className="h-5 w-5" />
          </div>
          <p className="text-sm text-muted-foreground">
            {generations.length === 0 ? "Nothing yet — " : "No matches — "}
            <Link to="/generate" className="text-primary hover:underline">
              create your first image
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
          <AnimatePresence>
            {filtered.map((g, i) => (
              <motion.button
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                type="button"
                key={g.id}
                onClick={() => setSelectedId(g.id)}
                className="group relative mb-4 break-inside-avoid rounded-2xl overflow-hidden glass text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <img
                  src={g.imageUrl}
                  alt={g.prompt}
                  className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition">
                  <p className="text-[10px] text-white/80 line-clamp-2 mb-2">{g.prompt}</p>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFav.mutate({ id: g.id, favorite: !g.favorite });
                      }}
                      aria-label={g.favorite ? "Unfavorite" : "Favorite"}
                      className={`h-8 w-8 rounded-lg glass grid place-items-center hover:text-primary ${g.favorite ? "text-primary" : ""}`}
                    >
                      <Heart className="h-3.5 w-3.5" fill={g.favorite ? "currentColor" : "none"} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadImage(g.imageUrl, `frameforge-${g.id.slice(0, 8)}`, g.contentType);
                      }}
                      aria-label="Download"
                      className="h-8 w-8 rounded-lg glass grid place-items-center hover:text-primary"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGen.mutate(g.id);
                      }}
                      aria-label="Delete"
                      className="h-8 w-8 rounded-lg glass grid place-items-center hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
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
          </AnimatePresence>
        </div>
      )}

      <GenerationDetailsModal generation={selected} onClose={() => setSelectedId(null)} />
    </DashboardShell>
  );
}
