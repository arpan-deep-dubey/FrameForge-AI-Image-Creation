import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, X, Zap } from "lucide-react";
import { useState } from "react";
import { studio } from "@/lib/studio-store";

type Pack = {
  id: string;
  credits: number;
  price: number;
  label: string;
  tagline: string;
  popular?: boolean;
};

const packs: Pack[] = [
  { id: "starter", credits: 500, price: 9, label: "Starter", tagline: "Quick top-up" },
  { id: "creator", credits: 1500, price: 24, label: "Creator", tagline: "Most popular", popular: true },
  { id: "studio", credits: 5000, price: 69, label: "Studio", tagline: "Best value" },
];

export function BuyCreditsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<string>("creator");
  const [state, setState] = useState<"idle" | "processing" | "done">("idle");
  const [added, setAdded] = useState(0);

  const confirm = () => {
    const pack = packs.find((p) => p.id === selected);
    if (!pack || state !== "idle") return;
    setState("processing");
    setTimeout(() => {
      studio.addCredits(pack.credits);
      setAdded(pack.credits);
      setState("done");
    }, 900);
  };

  const close = () => {
    onClose();
    setTimeout(() => { setState("idle"); setAdded(0); }, 300);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/70 backdrop-blur-md"
          onClick={close}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-3xl glass p-8 glow-crimson"
          >
            <button
              onClick={close}
              aria-label="Close"
              className="absolute top-4 right-4 h-9 w-9 rounded-lg glass grid place-items-center hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            {state === "done" ? (
              <div className="py-8 text-center">
                <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-crimson to-primary grid place-items-center glow-crimson">
                  <Check className="h-7 w-7" />
                </div>
                <h2 className="mt-6 font-display text-3xl font-semibold">+{added.toLocaleString()} credits added</h2>
                <p className="text-sm text-muted-foreground mt-2">Your balance is topped up. Time to create.</p>
                <button
                  onClick={close}
                  className="mt-6 px-6 py-2.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium"
                >
                  Back to studio
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                  <Sparkles className="h-3 w-3 text-primary" /> Top up
                </div>
                <h2 className="mt-2 font-display text-3xl font-semibold">Buy credits</h2>
                <p className="text-sm text-muted-foreground mt-1">Instant demo top-up — no payment required.</p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {packs.map((p) => {
                    const active = selected === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => setSelected(p.id)}
                        className={`relative text-left rounded-2xl p-4 border transition ${
                          active
                            ? "border-primary/60 glow-crimson bg-accent/40"
                            : "border-border/60 glass hover:border-primary/40"
                        }`}
                      >
                        {p.popular && (
                          <span className="absolute -top-2 right-3 text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-b from-crimson to-primary">
                            Popular
                          </span>
                        )}
                        <div className="text-xs text-muted-foreground">{p.label}</div>
                        <div className="mt-1 font-display text-2xl font-semibold">
                          {p.credits.toLocaleString()}
                        </div>
                        <div className="text-[11px] text-muted-foreground">credits</div>
                        <div className="mt-3 flex items-baseline justify-between">
                          <span className="text-sm font-medium">${p.price}</span>
                          <span className="text-[10px] text-muted-foreground">{p.tagline}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={confirm}
                  disabled={state === "processing"}
                  className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {state === "processing" ? (
                    <>Processing…</>
                  ) : (
                    <><Zap className="h-4 w-4" /> Add credits instantly</>
                  )}
                </button>
                <p className="text-center text-[11px] text-muted-foreground mt-3">
                  Demo mode · No card charged
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
