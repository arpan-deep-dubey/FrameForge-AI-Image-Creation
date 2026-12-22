import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, displayNameOf, initialsOf } from "@/hooks/useAuth";
import { useStudioOverview } from "@/hooks/useStudioData";
import {
  LayoutDashboard,
  Wand2,
  Images,
  User,
  Settings,
  Code2,
  CreditCard,
  Sparkles,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BuyCreditsModal } from "./BuyCreditsModal";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/generate", label: "Generate", icon: Wand2 },
  { to: "/history", label: "My Creations", icon: Images },
  { to: "/pricing", label: "Plans", icon: CreditCard },
  { to: "/api", label: "API", icon: Code2 },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

function SidebarContent({ onNavigate, onOpenCredits }: { onNavigate?: () => void; onOpenCredits: () => void }) {
  const { data: overview, isLoading } = useStudioOverview();
  const { user, profile } = useProfile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const name = displayNameOf(user, profile);

  const credits = overview?.credits ?? 0;
  const creditsMax = Math.max(overview?.creditsMax ?? 50, 1);
  const plan = overview?.plan ?? "free";
  const pct = Math.max(0, Math.min(100, Math.round((credits / creditsMax) * 100)));

  async function signOut() {
    onNavigate?.();
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }

  return (
    <>
      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-2 px-6 h-16 border-b border-border/60 shrink-0"
      >
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-crimson to-primary grid place-items-center glow-crimson">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-display text-lg font-semibold">Lumen</span>
      </Link>
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {items.map((it) => (
          <Link
            key={it.to}
            to={it.to}
            onClick={onNavigate}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent/40 transition"
            activeProps={{ className: "!text-foreground bg-accent/60 glow-crimson" }}
          >
            <it.icon className="h-4 w-4" />
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border/60 shrink-0">
        <div className="rounded-xl p-4 glass">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Credits</span>
            <span className="text-xs font-medium text-primary capitalize">{plan}</span>
          </div>
          <div className="text-2xl font-display font-semibold">
            {isLoading ? "—" : credits.toLocaleString()}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-accent overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-crimson to-primary transition-all"
              style={{ width: `${isLoading ? 0 : pct}%` }}
            />
          </div>
          <button
            onClick={() => {
              onNavigate?.();
              onOpenCredits();
            }}
            className="mt-3 w-full text-center text-xs py-2 rounded-md bg-gradient-to-b from-crimson to-primary font-medium hover:brightness-110 transition"
          >
            View credits
          </button>
        </div>
        <div className="mt-4 flex items-center gap-3 px-1">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-9 w-9 rounded-lg object-cover" />
          ) : (
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-crimson to-primary grid place-items-center text-xs font-medium">
              {initialsOf(name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm truncate">{name}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={signOut}
          className="mt-3 w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </>
  );
}

export function DashboardShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  const { data: overview } = useStudioOverview();
  const [buyOpen, setBuyOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-border/60 bg-surface/40 backdrop-blur-xl z-30">
        <SidebarContent onOpenCredits={() => setBuyOpen(true)} />
      </aside>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="lg:hidden fixed inset-y-0 left-0 w-72 max-w-[85vw] flex flex-col border-r border-border/60 bg-surface/95 backdrop-blur-xl z-50"
            >
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute top-4 right-4 h-8 w-8 rounded-lg glass grid place-items-center text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent
                onNavigate={() => setMobileOpen(false)}
                onOpenCredits={() => setBuyOpen(true)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="h-16 border-b border-border/60 backdrop-blur-xl bg-background/60 flex items-center gap-3 px-4 sm:px-6 sticky top-0 z-20">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden h-9 w-9 rounded-lg glass grid place-items-center text-muted-foreground hover:text-foreground shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold truncate">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-10">{children}</main>
      </div>

      <BuyCreditsModal
        open={buyOpen}
        onClose={() => setBuyOpen(false)}
        credits={overview?.credits ?? 0}
        plan={overview?.plan ?? "free"}
      />
    </div>
  );
}
