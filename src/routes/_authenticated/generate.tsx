import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Wand2, Download, Heart, RefreshCw, Info, AlertCircle } from "lucide-react";
import {
  ASPECT_RATIO_OPTIONS,
  GENERATION_COST,
  STEP_OPTIONS,
  STYLE_PRESETS,
  getAspectRatioSpec,
  modelDisplayName,
  type AspectRatioId,
  type StylePreset,
} from "@/lib/generation-config";
import { downloadImage, draftStore, useDraftGeneration } from "@/lib/studio-store";
import { useGenerateImage, useStudioOverview, useToggleFavorite } from "@/hooks/useStudioData";
import type { StudioGeneration } from "@/lib/studio-api.functions";

export const Route = createFileRoute("/_authenticated/generate")({ component: Generate });

function Generate() {
  const draft = useDraftGeneration();
  const { data: overview, isLoading: overviewLoading } = useStudioOverview();
  const generateMutation = useGenerateImage();
  const toggleFav = useToggleFavorite();

  const [style, setStyle] = useState<StylePreset>("Cinematic");
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>("1:1");
  const [steps, setSteps] = useState<number>(4);
  const [prompt, setPrompt] = useState(
    "A cinematic portrait of a warrior queen at dusk, crimson mist, 85mm film",
  );
  const [lastResultId, setLastResultId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (draft) {
      const next = draftStore.consume();
      if (next) {
        setPrompt(next.prompt);
        if (next.style && STYLE_PRESETS.includes(next.style)) {
          setStyle(next.style);
        }
        if (
          next.aspectRatio &&
          ASPECT_RATIO_OPTIONS.some((r) => r.id === next.aspectRatio)
        ) {
          setAspectRatio(next.aspectRatio);
        }
      }
    }
  }, [draft]);

  const credits = overview?.credits ?? 0;
  const spec = getAspectRatioSpec(aspectRatio);
  const currentResult: StudioGeneration | null =
    lastResultId && overview
      ? overview.generations.find((g) => g.id === lastResultId) ?? null
      : null;

  const isGenerating = generateMutation.isPending;
  const canGenerate =
    !isGenerating &&
    !overviewLoading &&
    credits >= GENERATION_COST &&
    prompt.trim().length >= 3;

  const handleGenerate = () => {
    if (!canGenerate) return;
    setErrorMsg(null);
    generateMutation.mutate(
      { prompt: prompt.trim(), style, aspectRatio, steps },
      {
        onSuccess: (res) => {
          setLastResultId(res.generation.id);
        },
        onError: (err) => {
          setErrorMsg(err instanceof Error ? err.message : "Image generation failed.");
        },
      },
    );
  };

  return (
    <DashboardShell title="Generate" subtitle="Real AI text-to-image powered by Cloudflare Workers AI.">
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* Controls */}
        <div className="space-y-4">
          <div className="rounded-2xl p-5 glass">
            <div className="flex items-center justify-between">
              <label htmlFor="prompt-input" className="text-xs uppercase tracking-widest text-muted-foreground">
                Prompt
              </label>
              <span className="text-[11px] text-muted-foreground">{prompt.length}/1000</span>
            </div>
            <textarea
              id="prompt-input"
              value={prompt}
              maxLength={1000}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              placeholder="Describe the scene, lighting, mood, and composition..."
              className="mt-2 w-full bg-transparent outline-none text-sm resize-none placeholder:text-muted-foreground/60"
            />
          </div>

          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Style preset</label>
            <div className="mt-3 flex flex-wrap gap-2">
              {STYLE_PRESETS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`px-3 py-1.5 text-xs rounded-full transition ${
                    style === s ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Aspect ratio</label>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {ASPECT_RATIO_OPTIONS.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setAspectRatio(r.id)}
                  className={`py-2 text-xs rounded-lg transition ${
                    aspectRatio === r.id ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 text-[11px] text-muted-foreground">
              <Info className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
              <span>
                {spec.description} · Model: <strong className="text-foreground">{spec.modelLabel}</strong>
                {aspectRatio === "1:1"
                  ? " (native square output)"
                  : " (custom dimensions supported)"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl p-5 glass">
            <label className="text-xs uppercase tracking-widest text-muted-foreground">Quality (diffusion steps)</label>
            {spec.supportsSteps ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                {STEP_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setSteps(opt.value)}
                    className={`py-2 px-2 text-[11px] rounded-lg transition ${
                      steps === opt.value ? "bg-gradient-to-b from-crimson to-primary" : "glass hover:text-primary"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-muted-foreground">
                Fixed 4-step distilled inference — {spec.modelLabel} does not accept custom step counts.
              </p>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="w-full py-3.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" /> Generating image…
              </>
            ) : !overviewLoading && credits < GENERATION_COST ? (
              <>Insufficient credits</>
            ) : (
              <>
                <Wand2 className="h-4 w-4" /> Generate — {GENERATION_COST} credits
              </>
            )}
          </button>
          <p className="text-center text-xs text-muted-foreground">
            {overviewLoading ? "Loading credits…" : `${credits.toLocaleString()} credits available · Auto-refunded on failure`}
          </p>
        </div>

        {/* Canvas */}
        <div className="rounded-2xl p-6 glass min-h-[460px] lg:min-h-[600px] grid place-items-center">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-xl"
              >
                <div
                  className="w-full rounded-2xl glass overflow-hidden relative"
                  style={{ aspectRatio: `${spec.width} / ${spec.height}` }}
                >
                  <div className="absolute inset-0 animate-shimmer" />
                  <div className="absolute inset-0 bg-gradient-to-br from-crimson/20 to-primary/10 grid place-items-center text-center p-6">
                    <div>
                      <RefreshCw className="h-7 w-7 mx-auto animate-spin text-primary" />
                      <p className="mt-3 text-sm font-medium">Rendering with {spec.modelLabel}…</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {spec.description} · {spec.supportsSteps ? steps : 4} steps
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : currentResult ? (
              <motion.div
                key={currentResult.id}
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-2xl space-y-4"
              >
                <div className="group relative rounded-2xl overflow-hidden bg-black/40 border border-border/50">
                  <img
                    src={currentResult.imageUrl}
                    alt={currentResult.prompt}
                    className="w-full h-auto max-h-[68vh] object-contain mx-auto"
                  />
                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toggleFav.mutate({
                          id: currentResult.id,
                          favorite: !currentResult.favorite,
                        })
                      }
                      aria-label={currentResult.favorite ? "Unfavorite" : "Favorite"}
                      className={`h-10 w-10 rounded-xl glass grid place-items-center hover:text-primary ${
                        currentResult.favorite ? "text-primary" : ""
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={currentResult.favorite ? "currentColor" : "none"} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadImage(
                          currentResult.imageUrl,
                          `frameforge-${currentResult.id.slice(0, 8)}`,
                          currentResult.contentType,
                        )
                      }
                      aria-label="Download"
                      className="h-10 w-10 rounded-xl glass grid place-items-center hover:text-primary"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="truncate max-w-md">{currentResult.prompt}</span>
                  <span>
                    {modelDisplayName(currentResult.model)} · {currentResult.width}×{currentResult.height}
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center max-w-sm"
              >
                <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center animate-pulse-glow">
                  <Wand2 className="h-7 w-7" />
                </div>
                <p className="mt-6 font-display text-xl">Ready when you are.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter a prompt, pick a style and ratio, and generate a real AI image.
                </p>
                <p className="mt-4 text-[11px] text-muted-foreground/80">
                  Text-to-image only — reference image uploads are disabled because the free-tier models do not support image-to-image input.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardShell>
  );
}
