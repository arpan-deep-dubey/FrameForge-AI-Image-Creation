import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardSidebar";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/settings")({ component: Settings });

function Settings() {
  const [notif, setNotif] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [priv, setPriv] = useState(true);
  return (
    <DashboardShell title="Settings" subtitle="Tune Lumen to your workflow.">
      <div className="max-w-3xl space-y-4">
        <Section title="Appearance">
          <Row label="Theme" desc="Lumen is optimized for dark mode.">
            <span className="text-sm text-muted-foreground">Dark (default)</span>
          </Row>
        </Section>

        <Section title="Notifications">
          <Row label="Generation complete" desc="Ping me when a batch finishes.">
            <Toggle on={notif} onChange={setNotif} />
          </Row>
          <Row label="Product updates" desc="Occasional news, no spam.">
            <Toggle on={marketing} onChange={setMarketing} />
          </Row>
        </Section>

        <Section title="Privacy">
          <Row label="Private by default" desc="New creations start private.">
            <Toggle on={priv} onChange={setPriv} />
          </Row>
          <Row label="Data export" desc="Download everything you've made.">
            <button className="text-sm px-3 py-1.5 rounded-lg glass hover:text-primary">Request export</button>
          </Row>
        </Section>

        <Section title="Danger zone">
          <Row label="Delete account" desc="Permanent. Cannot be undone.">
            <button className="text-sm px-3 py-1.5 rounded-lg text-destructive hover:bg-destructive/10">Delete</button>
          </Row>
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

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 rounded-full transition ${on ? "bg-gradient-to-r from-crimson to-primary" : "bg-accent"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
