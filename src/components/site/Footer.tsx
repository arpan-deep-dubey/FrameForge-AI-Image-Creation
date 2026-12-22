import { Link } from "@tanstack/react-router";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-12 md:grid-cols-5">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo />
          </Link>
          <p className="mt-4 text-sm text-muted-foreground max-w-xs">
            Cinematic AI text-to-image generation for creators, studios, and teams — powered by Cloudflare Workers AI and Supabase.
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
          <p>© 2026 FrameForge. All rights reserved.</p>
          <p>Built on free-tier Cloudflare Workers AI & Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
