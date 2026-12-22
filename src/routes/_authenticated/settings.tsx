import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { Loader2, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUpdateUserSettings, useUserSettings } from "@/hooks/useStudioData";
import { deleteAccountFn, exportUserDataFn } from "@/lib/studio-api.functions";
import { downloadJson } from "@/lib/studio-store";

export const Route = createFileRoute("/_authenticated/settings")({ component: Settings });

function Settings() {
  const { data: settings, isLoading } = useUserSettings();
  const updateSettings = useUpdateUserSettings();
  const [exporting, setExporting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const current = settings ?? {
    notify_complete: true,
    marketing_emails: false,
    private_by_default: true,
  };

  function toggleField(field: keyof typeof current) {
    updateSettings.mutate({
      ...current,
      [field]: !current[field],
    });
  }

  async function handleExport() {
    setExporting(true);
    try {
      const payload = await exportUserDataFn();
      downloadJson(payload, `frameforge-export-${new Date().toISOString().slice(0, 10)}.json`);
      toast.success("Data exported");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  async function handleDeleteAccount() {
    if (confirmText !== "DELETE" || deleting) return;
    setDeleting(true);
    try {
      await deleteAccountFn({ data: { confirmation: "DELETE" } });
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      toast.success("Account deleted permanently");
      navigate({ to: "/", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete account");
      setDeleting(false);
    }
  }

  return (
    <DashboardShell title="Settings" subtitle="Tune FrameForge to your workflow.">
      <div className="max-w-3xl space-y-4">
        <Section title="Appearance">
          <Row label="Theme" desc="FrameForge is optimized for dark mode.">
            <span className="text-sm text-muted-foreground">Dark (default)</span>
          </Row>
        </Section>

        <Section title="Notifications">
          <Row label="Generation complete" desc="Show completion alerts when an image finishes.">
            <Toggle
              on={current.notify_complete}
              disabled={isLoading || updateSettings.isPending}
              onChange={() => toggleField("notify_complete")}
            />
          </Row>
          <Row label="Product updates" desc="Occasional news, no spam.">
            <Toggle
              on={current.marketing_emails}
              disabled={isLoading || updateSettings.isPending}
              onChange={() => toggleField("marketing_emails")}
            />
          </Row>
        </Section>

        <Section title="Privacy">
          <Row label="Private by default" desc="All generated images are stored privately per user.">
            <Toggle
              on={current.private_by_default}
              disabled={isLoading || updateSettings.isPending}
              onChange={() => toggleField("private_by_default")}
            />
          </Row>
          <Row label="Data export" desc="Download your profile, credits ledger, and prompt history as JSON.">
            <button
              onClick={handleExport}
              disabled={exporting}
              className="text-sm px-3 py-1.5 rounded-lg glass hover:text-primary inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Export JSON
            </button>
          </Row>
        </Section>

        <Section title="Danger zone">
          <Row label="Delete account" desc="Permanently deletes your account, images, and credit history.">
            <button
              onClick={() => setConfirmDeleteOpen(true)}
              className="text-sm px-3 py-1.5 rounded-lg text-destructive hover:bg-destructive/10"
            >
              Delete
            </button>
          </Row>
          {confirmDeleteOpen && (
            <div className="px-6 py-4 bg-destructive/5 space-y-3">
              <p className="text-xs text-muted-foreground">
                This cannot be undone. Type <strong className="text-foreground">DELETE</strong> to confirm permanent account removal.
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="flex-1 min-w-[160px] rounded-lg glass px-3 py-2 text-sm outline-none"
                />
                <button
                  onClick={() => {
                    setConfirmDeleteOpen(false);
                    setConfirmText("");
                  }}
                  className="px-3 py-2 rounded-lg glass text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={confirmText !== "DELETE" || deleting}
                  className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Confirm delete
                </button>
              </div>
            </div>
          )}
        </Section>
      </div>
    </DashboardShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl glass overflow-hidden">
      <div className="px-6 py-4 border-b border-border/60">
        <h3 className="font-display text-base font-semibold">{title}</h3>
      </div>
      <div className="divide-y divide-border/60">{children}</div>
    </div>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="min-w-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      {children}
    </div>
  );
}

function Toggle({
  on,
  disabled,
  onChange,
}: {
  on: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onChange}
      aria-pressed={on}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-60 ${on ? "bg-gradient-to-r from-crimson to-primary" : "bg-accent"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
