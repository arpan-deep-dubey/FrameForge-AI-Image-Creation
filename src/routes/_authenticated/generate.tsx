import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Wand2, Upload, Sparkles, Download, Heart, RefreshCw } from "lucide-react";
import s1 from "@/assets/showcase-1.jpg";
import s2 from "@/assets/showcase-2.jpg";
import s3 from "@/assets/showcase-3.jpg";
import s4 from "@/assets/showcase-4.jpg";
import { studio, useStudio, downloadImage, type Generation } from "@/lib/studio-store";

export const Route = createFileRoute("/_authenticated/generate")({ component: Generate });

const styles = ["Cinematic", "Editorial", "Anime", "3D Render", "Product", "Concept"];
const ratios = ["1:1", "3:4", "4:3", "16:9", "9:16"];
const pool = [s1, s2, s3, s4];

const COST = 4;

function Generate() {
  const draft = useStudio((s) => s.draftPrompt);
  const credits = useStudio((s) => s.credits);
  const [loading, setLoading] = useState(false);
  const [style, setStyle] = useState("Cinematic");
  const [ratio, setRatio] = useState("1:1");
  const [prompt, setPrompt] = useState("A cinematic portrait of a warrior queen at dusk, crimson mist, 85mm film");
  const [imgs, setImgs] = useState<Generation[] | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (draft) {
      setPrompt(draft);
      studio.setDraftPrompt(null);
    }
  }, [draft]);

  const generate = () => {
    if (loading || credits < COST || !prompt.trim()) return;
    setLoading(true);
    setImgs(null);
    setTimeout(() => {
      const created = pool.map((src) =>
        studio.addGeneration({ src, prompt: `${prompt} · ${style} · ${ratio}` }),
      );
      studio.addPrompt(prompt);
      studio.spendCredits(COST);
      setImgs(created);
      setLoading(false);
    }, 2200);
  };


  return (
    <DashboardShell title="Generate" subtitle="Turn thought into image.">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Controls */}
        <div className="space-y-4">
          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              className="mt-2 w-full bg-transparent outline-none text-sm resize-none"
            />
            <button className="mt-2 text-xs inline-flex items-center gap-1 text-primary hover:brightness-110">
              <Sparkles className="h-3 w-3" /> Enhance prompt
            </button>
          </div>

          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Style</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {styles.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`px-3 py-1.5 text-xs rounded-full transition ${
                    style === s ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
                  }`}
                >{s}</button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Aspect ratio</label>
            <div className="mt-3 flex gap-2">
              {ratios.map((r) => (
                <button
                  key={r}
                  onClick={() => setRatio(r)}
                  className={`flex-1 py-2 text-xs rounded-lg transition ${
                    ratio === r ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
                  }`}
                >{r}</button>
              ))}
            </div>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); }}
            className={`rounded-2xl p-5 glass border-dashed transition ${dragOver ? "glow-crimson" : ""}`}
          >
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Reference image</label>
            <div className="mt-3 grid place-items-center py-6 rounded-xl border border-dashed border-border/60 text-center">
              <Upload className="h-5 w-5 text-muted-foreground mb-2" />
              <p className="text-xs text-muted-foreground">Drop an image or click to upload</p>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={loading || credits < COST}
            className="w-full py-3.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? <><RefreshCw className="h-4 w-4 animate-spin" /> Generating...</> : credits < COST ? <>Out of credits</> : <><Wand2 className="h-4 w-4" /> Generate — {COST} credits</>}
          </button>
          <p className="text-center text-xs text-muted-foreground">{credits.toLocaleString()} credits available</p>
        </div>

        {/* Canvas */}
        <div className="rounded-2xl p-6 glass min-h-[600px]">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl glass overflow-hidden relative">
                    <div className="absolute inset-0 animate-shimmer" />
                    <div className="absolute inset-0 bg-gradient-to-br from-crimson/20 to-primary/10" />
                  </div>
                ))}
              </motion.div>
            ) : imgs ? (
              <motion.div key="imgs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 gap-4">
                {imgs.map((g, i) => (
                  <motion.div
                    key={g.id}
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="group relative aspect-square rounded-xl overflow-hidden"
                  >
                    <img src={g.src} alt={g.prompt} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition" />
                    <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                      <button
                        onClick={() => studio.toggleFavorite(g.id)}
                        aria-label="Favorite"
                        className={`h-9 w-9 rounded-lg glass grid place-items-center hover:text-primary ${g.favorite ? "text-primary" : ""}`}
                      >
                        <Heart className="h-4 w-4" fill={g.favorite ? "currentColor" : "none"} />
                      </button>
                      <button
                        onClick={() => downloadImage(g.src, `lumen-${g.id}.jpg`)}
                        aria-label="Download"
                        className="h-9 w-9 rounded-lg glass grid place-items-center hover:text-primary"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full min-h-[500px] grid place-items-center text-center">
                <div>
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center animate-pulse-glow">
                    <Wand2 className="h-7 w-7" />
                  </div>
                  <p className="mt-6 font-display text-xl">Ready when you are.</p>
                  <p className="text-sm text-muted-foreground mt-1">Tune your prompt and hit generate.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardShell>
  );
}
