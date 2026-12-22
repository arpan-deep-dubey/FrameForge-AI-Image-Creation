import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, displayNameOf, initialsOf } from "@/hooks/useAuth";
import { LayoutDashboard, Wand2, Images, User, Settings, Code2, CreditCard, Sparkles, LogOut } from "lucide-react";
import { useState } from "react";
import { useStudio } from "@/lib/studio-store";
import { BuyCreditsModal } from "./BuyCreditsModal";


const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/generate", label: "Generate", icon: Wand2 },
  { to: "/history", label: "My Creations", icon: Images },
  { to: "/pricing", label: "Billing", icon: CreditCard },
  { to: "/api", label: "API", icon: Code2 },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const credits = useStudio((s) => s.credits);
  const creditsMax = useStudio((s) => s.creditsMax);
  const [buyOpen, setBuyOpen] = useState(false);
  const { user, profile } = useProfile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const name = displayNameOf(user, profile);

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  }
  const pct = Math.max(4, Math.min(100, Math.round((credits / creditsMax) * 100)));

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-border/60 bg-surface/40 backdrop-blur-xl z-30">
      <Link to="/" className="flex items-center gap-2 px-6 h-16 border-b border-border/60">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-crimson to-primary grid place-items-center glow-crimson">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-display text-lg font-semibold">Lumen</span>
      </Link>
      <nav className="flex-1 px-3 py-6 space-y-1">
        {items.map((it) => (
          <Link
            key={it.to}
            to={it.to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-accent/40 transition"
            activeProps={{ className: "!text-foreground bg-accent/60 glow-crimson" }}
          >
            <it.icon className="h-4 w-4" />
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border/60">
        <div className="rounded-xl p-4 glass">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Credits</span>
            <span className="text-xs font-medium text-primary">Pro</span>
          </div>
          <div className="text-2xl font-display font-semibold">{credits.toLocaleString()}</div>
          <div className="mt-2 h-1.5 rounded-full bg-accent overflow-hidden">
            <div className="h-full bg-gradient-to-r from-crimson to-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          <button
            onClick={() => setBuyOpen(true)}
            className="mt-3 w-full text-center text-xs py-2 rounded-md bg-gradient-to-b from-crimson to-primary font-medium hover:brightness-110 transition"
          >
            Buy credits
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
      <BuyCreditsModal open={buyOpen} onClose={() => setBuyOpen(false)} />
    </aside>
  );
}


export function DashboardShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="min-h-screen">
      <DashboardSidebar />
      <div className="lg:pl-64">
        <header className="h-16 border-b border-border/60 backdrop-blur-xl bg-background/60 flex items-center px-6 sticky top-0 z-20">
          <div>
            <h1 className="font-display text-xl font-semibold">{title}</h1>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </header>
        <main className="p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
