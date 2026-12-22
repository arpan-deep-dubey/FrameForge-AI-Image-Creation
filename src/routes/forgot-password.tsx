import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Mail, Loader2, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import s1 from "@/assets/showcase-1.jpg";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — FrameForge" },
      { name: "description", content: "Reset your FrameForge account password." },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Check your email for the reset link");
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="relative hidden lg:block overflow-hidden">
        <img src={s1} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-background/40 via-background/70 to-background" />
      </div>
      <div className="flex items-center justify-center p-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-sm"
        >
          <Link to="/login" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary mb-6">
            <ArrowLeft className="h-3 w-3" /> Back to sign in
          </Link>
          <h1 className="font-display text-3xl font-semibold">Reset password</h1>
          <p className="text-sm text-muted-foreground mt-1">Enter your email and we'll send you a link to set a new password.</p>

          {sent ? (
            <div className="mt-8 rounded-2xl p-6 glass text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-gradient-to-br from-crimson to-primary grid place-items-center mb-4">
                <Check className="h-5 w-5" />
              </div>
              <p className="text-sm">If an account exists for <span className="text-foreground">{email}</span>, you will receive a reset link shortly.</p>
              <Link to="/login" className="mt-4 inline-block text-sm text-primary hover:underline">Return to sign in</Link>
            </div>
          ) : (
            <form className="mt-8 space-y-3" onSubmit={onSubmit}>
              <div className="flex items-center gap-2 rounded-xl glass px-3 py-2.5 focus-within:glow-crimson transition">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@studio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 transition disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Send reset link
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
