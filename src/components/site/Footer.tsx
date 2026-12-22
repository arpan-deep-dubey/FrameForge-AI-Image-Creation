import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 md:grid-cols-5">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-crimson to-primary grid place-items-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-lg font-semibold">Lumen</span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            FrameForge AI Image Creation — cinematic text-to-image generation powered by Cloudflare Workers AI and Supabase.
          </p>
        </div>
        {[
          {
            title: "Product",
            links: [
              ["Features", "/features"],
              ["Pricing", "/pricing"],
              ["Generate", "/generate"],
              ["API", "/api"],
            ],
          },
          {
            title: "Studio",
            links: [
              ["Dashboard", "/dashboard"],
              ["My Creations", "/history"],
              ["Profile", "/profile"],
              ["Settings", "/settings"],
            ],
          },
          {
            title: "Legal",
            links: [
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
            ],
          },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold mb-4">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link
                    to={href}
                    className="text-sm text-muted-foreground hover:text-foreground transition"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 py-6">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 FrameForge (Lumen). All rights reserved.</p>
          <p>Built on free-tier Cloudflare Workers AI & Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
