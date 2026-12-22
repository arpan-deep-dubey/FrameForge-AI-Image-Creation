import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Lock, Loader2, Check, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import s1 from "@/assets/showcase-1.jpg";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "New password — FrameForge" },
      { name: "description", content: "Set a new password for your FrameForge account." },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);

  useEffect(() => {
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) {
        setValid(true);
        setChecking(false);
      }
    });

    async function verifyRecoveryLink() {
      // 1. Check PKCE `?code=...` flow (default in Supabase v2).
      const searchParams = new URLSearchParams(window.location.search);
      const code = searchParams.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (!error) {
          setValid(true);
          setChecking(false);
          return;
        }
      }

      // 2. Check legacy hash `#type=recovery&access_token=...` flow.
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      if (hashParams.get("type") === "recovery" && hashParams.get("access_token")) {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        setValid(Boolean(data.session));
        setChecking(false);
        return;
      }

      // 3. Already exchanged into an active recovery session.
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setValid(Boolean(data.session));
      setChecking(false);
    }

    verifyRecoveryLink();

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setDone(true);
      toast.success("Password updated");
      setTimeout(() => navigate({ to: "/login", replace: true }), 1500);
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
          <h1 className="font-display text-3xl font-semibold">Set new password</h1>
          <p className="text-sm text-muted-foreground mt-1">Choose a strong password for your FrameForge account.</p>

          {checking ? (
            <div className="mt-8 rounded-2xl p-6 glass flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying reset link…
            </div>
          ) : !valid ? (
            <div className="mt-8 rounded-2xl p-6 glass">
              <p className="text-sm text-destructive">This reset link is invalid or has expired.</p>
              <Link to="/forgot-password" className="mt-4 inline-block text-sm text-primary hover:underline">Request a new link</Link>
            </div>
          ) : done ? (
            <div className="mt-8 rounded-2xl p-6 glass text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-gradient-to-br from-crimson to-primary grid place-items-center mb-4">
                <Check className="h-5 w-5" />
              </div>
              <p className="text-sm">Password updated. Redirecting you to sign in…</p>
            </div>
          ) : (
            <form className="mt-8 space-y-3" onSubmit={onSubmit}>
              <div className="flex items-center gap-2 rounded-xl glass px-3 py-2.5 focus-within:glow-crimson transition">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 transition disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Update password
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
