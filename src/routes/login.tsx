import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Mail, Lock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import s1 from "@/assets/showcase-1.jpg";
import { supabase } from "@/integrations/supabase/client";
import { BrandLogo } from "@/components/site/BrandLogo";

type AuthSearch = { redirect?: string };

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — FrameForge" },
      { name: "description", content: "Sign in to FrameForge to create cinematic AI images." },
      { property: "og:title", content: "Sign in — FrameForge" },
      { property: "og:image", content: "/og-image.png" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: Login,
});

function Login() {
  return <AuthShell title="Welcome back" subtitle="Sign in to continue creating." mode="login" />;
}

function safePath(value: string | undefined) {
  if (!value) return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export function AuthShell({ title, subtitle, mode }: { title: string; subtitle: string; mode: "login" | "signup" }) {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as AuthSearch;
  const destination = safePath(search.redirect);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or session lands after OAuth) → go where they meant to go.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: destination, replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        navigate({ to: destination, replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [destination, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: { display_name: name.trim() || email.split("@")[0], full_name: name.trim() },
          },
        });
        if (err) throw err;
        if (!data.session) {
          toast.success("Account created! Check your email to confirm your address before signing in.");
          navigate({ to: "/login", replace: true });
          return;
        }
        toast.success("Welcome to FrameForge");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        toast.success("Signed in");
      }
      navigate({ to: destination, replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function onGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      const redirectUrl = `${window.location.origin}${destination}`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });
      if (err) throw err;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google sign-in failed";
      setError(message);
      toast.error(message);
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="relative hidden lg:block overflow-hidden">
        <img src={s1} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-background/40 via-background/70 to-background" />
        <div className="relative h-full p-12 flex flex-col justify-between">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo />
          </Link>
          <div>
            <p className="font-display text-3xl leading-tight max-w-md">
              "FrameForge is the closest thing to a co-director I've ever used."
            </p>
            <p className="mt-4 text-sm text-muted-foreground">— Iris Nakamura, OBSCURA</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-8 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-sm"
        >
          <h1 className="font-display text-3xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>

          <div className="mt-8 space-y-2">
            <button
              type="button"
              onClick={onGoogle}
              disabled={googleLoading}
              className="w-full py-2.5 rounded-xl glass hover:text-primary transition text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {googleLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Continue with Google
            </button>
          </div>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex-1 h-px bg-border" /> or <span className="flex-1 h-px bg-border" />
          </div>

          <form className="space-y-3" onSubmit={onSubmit}>
            {mode === "signup" && (
              <Field
                icon={<Sparkles className="h-4 w-4" />}
                placeholder="Full name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Field
              icon={<Mail className="h-4 w-4" />}
              placeholder="you@studio.com"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              icon={<Lock className="h-4 w-4" />}
              placeholder="••••••••"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "login" && (
              <div className="text-right">
                <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-primary">
                  Forgot password?
                </Link>
              </div>
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {mode === "login" ? "Sign in" : "Create account"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground text-center">
            {mode === "login" ? (
              <>New to FrameForge? <Link to="/signup" className="text-foreground hover:text-primary">Create account</Link></>
            ) : (
              <>Already have an account? <Link to="/login" className="text-foreground hover:text-primary">Sign in</Link></>
            )}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Field({ icon, ...props }: { icon: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex items-center gap-2 rounded-xl glass px-3 py-2.5 focus-within:glow-crimson transition">
      <span className="text-muted-foreground">{icon}</span>
      <input {...props} className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground" />
    </div>
  );
}
