import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Camera, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, displayNameOf, initialsOf } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/profile")({ component: Profile });

function Profile() {
  const { user, profile } = useProfile();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? "");
      setAvatarUrl(profile.avatar_url ?? "");
    }
  }, [profile?.id, profile?.display_name, profile?.avatar_url]);

  const name = displayName || displayNameOf(user, profile);

  async function save() {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, display_name: displayName.trim() || null, avatar_url: avatarUrl.trim() || null });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated");
  }

  return (
    <DashboardShell title="Profile" subtitle="How you appear across Lumen.">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl p-6 glass">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 rounded-2xl bg-gradient-to-br from-crimson to-primary grid place-items-center font-display text-2xl glow-crimson overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                initialsOf(name)
              )}
              <span className="absolute -bottom-2 -right-2 h-8 w-8 rounded-lg glass grid place-items-center text-muted-foreground">
                <Camera className="h-3.5 w-3.5" />
              </span>
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold">{name}</h2>
              <p className="text-sm text-muted-foreground">{user?.email} · Pro plan</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5 glass">
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="mt-2 w-full bg-transparent outline-none text-sm"
          />
        </div>

        <div className="rounded-2xl p-5 glass">
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Avatar URL</label>
          <input
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…"
            className="mt-2 w-full bg-transparent outline-none text-sm"
          />
        </div>

        <div className="rounded-2xl p-5 glass">
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Email</label>
          <input
            value={user?.email ?? ""}
            readOnly
            className="mt-2 w-full bg-transparent outline-none text-sm text-muted-foreground"
          />
        </div>

        <button
          onClick={save}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-b from-crimson to-primary text-sm font-medium hover:brightness-110 inline-flex items-center gap-2 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
        </button>
      </div>
    </DashboardShell>
  );
}
