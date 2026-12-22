import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, displayNameOf, initialsOf } from "@/hooks/useAuth";
import { useStudioOverview } from "@/hooks/useStudioData";
import { isValidAvatarUrl } from "@/lib/generation-config";

export const Route = createFileRoute("/_authenticated/profile")({ component: Profile });

function Profile() {
  const { user, profile } = useProfile();
  const { data: overview } = useStudioOverview();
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
  const plan = overview?.plan ?? "free";
  const previewValid = avatarUrl.trim().length > 0 && isValidAvatarUrl(avatarUrl);

  async function save() {
    if (!user) return;
    if (!isValidAvatarUrl(avatarUrl)) {
      toast.error("Avatar URL must start with https://");
      return;
    }
    const cleanName = displayName.trim().slice(0, 80);
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      display_name: cleanName || null,
      avatar_url: avatarUrl.trim() || null,
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated");
  }

  return (
    <DashboardShell title="Profile" subtitle="How you appear across FrameForge.">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-2xl p-6 glass">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 rounded-2xl bg-gradient-to-br from-crimson to-primary grid place-items-center font-display text-2xl glow-crimson overflow-hidden shrink-0">
              {previewValid ? (
                <img src={avatarUrl.trim()} alt="" className="h-full w-full object-cover" />
              ) : (
                initialsOf(name)
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-semibold truncate">{name}</h2>
              <p className="text-sm text-muted-foreground truncate">
                {user?.email} · <span className="capitalize">{plan}</span> plan
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-5 glass">
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Display name</label>
          <input
            value={displayName}
            maxLength={80}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="mt-2 w-full bg-transparent outline-none text-sm"
          />
        </div>

        <div className="rounded-2xl p-5 glass">
          <label className="text-xs uppercase tracking-widest text-muted-foreground">Avatar URL (HTTPS only)</label>
          <input
            value={avatarUrl}
            type="url"
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="mt-2 w-full bg-transparent outline-none text-sm"
          />
          {avatarUrl.trim() && !isValidAvatarUrl(avatarUrl) && (
            <p className="mt-2 text-xs text-destructive">Must be a valid https:// URL.</p>
          )}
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
