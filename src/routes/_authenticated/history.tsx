import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Heart, Search, Wand2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useStudio, studio, downloadImage, type Generation } from "@/lib/studio-store";
import { GenerationDetailsModal } from "@/components/site/GenerationDetailsModal";

export const Route = createFileRoute("/_authenticated/history")({ component: History });

const filters = ["All", "Favorites", "Cinematic", "Editorial", "Anime", "3D Render", "Product", "Concept"];

function parseStyle(prompt: string) {
  const parts = prompt.split(" · ");
  return parts[1] ?? "Cinematic";
}

function History() {
  const generations = useStudio((s) => s.generations);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return generations.filter((g) => {
      const matchesQuery = !q || g.prompt.toLowerCase().includes(q);
      const style = parseStyle(g.prompt);
      const matchesFilter =
        filter === "All" ||
        (filter === "Favorites" && g.favorite) ||
        style === filter;
      return matchesQuery && matchesFilter;
    });
  }, [generations, query, filter]);

  const selected = generations.find((g) => g.id === selectedId) ?? null;

  return (
    <DashboardShell title="My creations" subtitle="Everything you've made with Lumen.">
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <div className="flex items-center gap-2 rounded-xl glass px-3 py-2 flex-1 max-w-sm">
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl p-12 glass text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center mb-4">
            <Wand2 className="h-5 w-5" />
          </div>
          <p className="text-sm text-muted-foreground">
            {generations.length === 0
              ? "Nothing yet — "
              : "No matches — "}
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
                  src={g.src}
                  alt={g.prompt}
                  className="w-full h-auto group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition">
                  <p className="text-[10px] text-white/80 line-clamp-2 mb-2">{g.prompt}</p>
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
          </AnimatePresence>
        </div>
      )}

      <GenerationDetailsModal generation={selected} onClose={() => setSelectedId(null)} />
    </DashboardShell>
  );
}
