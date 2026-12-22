import { Link } from "@tanstack/react-router";
import { Sparkles, Github, Twitter, Youtube } from "lucide-react";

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
            Cinematic AI image generation for creators, studios, and teams building the next generation of visual work.
          </p>
          <div className="mt-6 flex gap-3">
            {[Twitter, Github, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="h-9 w-9 grid place-items-center rounded-lg glass hover:text-primary transition">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        {[
          { title: "Product", links: [["Features","/features"],["Pricing","/pricing"],["Generate","/generate"],["API","/api"]] },
          { title: "Company", links: [["About","#"],["Blog","#"],["Careers","#"],["Press","#"]] },
          { title: "Legal", links: [["Privacy","/privacy"],["Terms","/terms"],["License","#"],["Security","#"]] },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="text-sm font-semibold mb-4">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link to={href} className="text-sm text-muted-foreground hover:text-foreground transition">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/60 py-6">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 Lumen AI, Inc. All rights reserved.</p>
          <p>Made for creators who chase the impossible.</p>
        </div>
      </div>
    </footer>
  );
}
