import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { X, Copy, Wand2, Download, Heart, Check, Calendar, Trash2 } from "lucide-react";
import { downloadImage, draftStore } from "@/lib/studio-store";
import {
  modelDisplayName,
  type AspectRatioId,
  type StylePreset,
} from "@/lib/generation-config";
import type { StudioGeneration } from "@/lib/studio-api.functions";
import { useDeleteGeneration, useToggleFavorite } from "@/hooks/useStudioData";

export function GenerationDetailsModal({
  generation,
  onClose,
}: {
  generation: StudioGeneration | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const toggleFav = useToggleFavorite();
  const deleteGen = useDeleteGeneration();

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

  const copyPrompt = async () => {
    if (!generation) return;
    try {
      await navigator.clipboard.writeText(generation.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked
    }
  };

  const handleDelete = () => {
    if (!generation || deleteGen.isPending) return;
    deleteGen.mutate(generation.id, { onSuccess: onClose });
  };

  return (
    <AnimatePresence>
      {generation && (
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

            <div className="relative bg-black/40 grid place-items-center min-h-[260px] md:min-h-[320px] overflow-hidden">
              <img
                src={generation.imageUrl}
                alt={generation.prompt}
                className="w-full h-full object-contain md:max-h-[90vh]"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col gap-6 overflow-y-auto">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Prompt</p>
                <p className="font-display text-lg leading-relaxed">{generation.prompt}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Style</p>
                  <p className="mt-1 text-sm font-medium">{generation.style}</p>
                </div>
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Aspect ratio</p>
                  <p className="mt-1 text-sm font-medium">
                    {generation.aspectRatio} · {generation.width}×{generation.height}
                  </p>
                </div>
                <div className="rounded-xl p-4 glass">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Model</p>
                  <p className="mt-1 text-sm font-medium">{modelDisplayName(generation.model)}</p>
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
                    draftStore.set({
                      prompt: generation.prompt,
                      style: generation.style as StylePreset,
                      aspectRatio: generation.aspectRatio as AspectRatioId,
                    });
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition inline-flex items-center justify-center gap-2"
                >
                  <Wand2 className="h-4 w-4" /> Regenerate
                </Link>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={copyPrompt}
                    className="py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-1.5"
                  >
                    {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
                  </button>
                  <button
                    onClick={() => toggleFav.mutate({ id: generation.id, favorite: !generation.favorite })}
                    className={`py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-1.5 ${generation.favorite ? "text-primary" : ""}`}
                  >
                    <Heart className="h-3.5 w-3.5" fill={generation.favorite ? "currentColor" : "none"} />
                    {generation.favorite ? "Saved" : "Favorite"}
                  </button>
                  <button
                    onClick={() =>
                      downloadImage(
                        generation.imageUrl,
                        `frameforge-${generation.id.slice(0, 8)}`,
                        generation.contentType,
                      )
                    }
                    className="py-2.5 rounded-xl glass text-xs font-medium hover:text-primary inline-flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>

                <button
                  onClick={handleDelete}
                  disabled={deleteGen.isPending}
                  className="w-full py-2 rounded-xl text-xs text-destructive hover:bg-destructive/10 transition inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleteGen.isPending ? "Deleting…" : "Delete creation"}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
