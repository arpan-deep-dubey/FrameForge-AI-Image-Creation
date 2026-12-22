import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Sparkles, X } from "lucide-react";

type BuyCreditsModalProps = {
  open: boolean;
  onClose: () => void;
  credits?: number;
  plan?: string;
};

/**
 * Honest free-tier modal: prevents fake client-side credit minting and never
 * enables paid billing without explicit user approval.
 */
export function BuyCreditsModal({ open, onClose, credits = 0, plan = "free" }: BuyCreditsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl glass p-8 glow-crimson"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 h-9 w-9 rounded-lg glass grid place-items-center hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" /> Free Tier Mode
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold">Credits & Plan</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Paid checkout is currently disabled so FrameForge stays 100% free with no accidental charges.
            </p>

            <div className="mt-6 rounded-2xl p-5 glass border border-border/60 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Current plan</span>
                <span className="font-medium capitalize text-primary">{plan}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Available credits</span>
                <span className="font-display text-xl font-semibold">{credits.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Cost per image</span>
                <span className="font-medium">4 credits</span>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2.5 text-xs text-muted-foreground rounded-xl bg-accent/30 p-3.5">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <span>
                Credits are stored securely in PostgreSQL and managed strictly on the server. Failed AI generations are refunded automatically.
              </span>
            </div>

            <button
              onClick={onClose}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium glow-crimson hover:brightness-110 transition"
            >
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
