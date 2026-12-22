import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { X, Copy, Wand2, Download, Heart, Check, Calendar } from "lucide-react";
import { studio, downloadImage, type Generation } from "@/lib/studio-store";

function parseMeta(prompt: string) {
  const parts = prompt.split(" · ");
  return {
    text: parts[0] ?? prompt,
    style: parts[1] ?? "Cinematic",
    ratio: parts[2] ?? "1:1",
  };
}

export function GenerationDetailsModal({
  generation,
  onClose,
}: {
  generation: Generation | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!generation) return;
    setCopied(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [generation, onClose]);

  const meta = generation ? parseMeta(generation.prompt) : null;

  const copyPrompt = async () => {
    if (!meta) return;
    try {
      await navigator.clipboard.writeText(meta.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {generation && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center p-4 bg-background/80 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            transition={{ type: "spring", damping: 24, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl grid md:grid-cols-[1.1fr_1fr] rounded-3xl overflow-hidden glass border border-border/60 max-h-[90vh]"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 h-9 w-9 rounded-full glass grid place-items-center hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative bg-black/40 grid place-items-center min-h-[320px]">
              <img
                src={generation.src}
                alt={meta.text}
                className="w-full h-full object-cover md:max-h-[90vh]"
              />
              <div className="absolute -inset-20 bg-crimson/10 blur-3xl -z-0 pointer-events-none" />
            </div>

            <div className="p-8 flex flex-col gap-6 overflow-y-auto">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Prompt</p>
                <p className="font-display text-lg leading-relaxed">{meta.text}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Style</p>
                  <p className="mt-1 text-sm font-medium">{meta.style}</p>
                </div>
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Aspect ratio</p>
                  <p className="mt-1 text-sm font-medium">{meta.ratio}</p>
                </div>
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Model</p>
                  <p className="mt-1 text-sm font-medium">Lumen v4</p>
                </div>
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> Created
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {new Date(generation.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-auto space-y-2">
                <Link
                  to="/generate"
                  onClick={() => {
                    studio.setDraftPrompt(meta.text);
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition inline-flex items-center justify-center gap-2"
                >
                  <Wand2 className="h-4 w-4" /> Regenerate
                </Link>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={copyPrompt}
                    className="py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-2"
                  >
                    {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy prompt</>}
                  </button>
                  <button
                    onClick={() => studio.toggleFavorite(generation.id)}
                    className={`py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-2 ${generation.favorite ? "text-primary" : ""}`}
                  >
                    <Heart className="h-3.5 w-3.5" fill={generation.favorite ? "currentColor" : "none"} />
                    {generation.favorite ? "Saved" : "Favorite"}
                  </button>
                  <button
                    onClick={() => downloadImage(generation.src, `lumen-${generation.id}.jpg`)}
                    className="py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-2"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
