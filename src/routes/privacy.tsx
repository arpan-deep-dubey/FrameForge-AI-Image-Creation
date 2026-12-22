import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { Database, Eye, Cookie, Cloud, Calendar, UserCheck, Mail } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => ({
    meta: [
      { title: "Privacy Policy — FrameForge" },
      { name: "description", content: "Learn how FrameForge collects, uses, and protects your personal information." },
      { property: "og:title", content: "Privacy Policy — FrameForge" },
      { property: "og:description", content: "How FrameForge handles your data, prompts, and generated images." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const sections = [
  {
    icon: Database,
    title: "1. Information We Collect",
    text: `We collect account information (email, name), prompts you submit, generated images, usage data such as generation counts, and payment information processed by our payment partners. We do not intentionally collect sensitive personal information unless you choose to provide it.`,
  },
  {
    icon: Eye,
    title: "2. How We Use Your Information",
    text: `We use your data to provide and improve the Service, process transactions, prevent abuse, communicate product updates, and enforce our Terms of Service. Prompts and images may be reviewed for safety and quality purposes.`,
  },
  {
    icon: Cookie,
    title: "3. Cookies and Analytics",
    text: `FrameForge uses cookies and similar technologies to remember your session, understand usage patterns, and improve performance. You can manage cookie preferences through your browser settings.`,
  },
  {
    icon: Cloud,
    title: "4. Third-Party Services",
    text: `We rely on trusted third-party providers for hosting, authentication, payments, and analytics. These providers have access only to the data necessary to perform their services and are contractually obligated to protect it.`,
  },
  {
    icon: Calendar,
    title: "5. Data Retention",
    text: `We retain your account data for as long as your account is active. Generated images and prompts are retained according to your plan and may be deleted upon account closure. Aggregated analytics may be kept longer for reporting.`,
  },
  {
    icon: UserCheck,
    title: "6. Your Rights",
    text: `You may access, update, or delete your account information from your profile settings. You can also request deletion of your account and associated data by contacting support. We will respond to requests in accordance with applicable law.`,
  },
  {
    icon: Mail,
    title: "7. Contact Us",
    text: `For questions about this Privacy Policy or your data, contact us at support@frameforge.app.`,
  },
];

function PrivacyPage() {
  return (
    <div className="relative overflow-hidden">
      <MouseGlow />
      <Navbar />
      <section className="pt-40 pb-24">
        <div className="mx-auto max-w-3xl px-6">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-xs uppercase tracking-widest text-primary/80 mb-3">Legal</p>
              <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight">
                Privacy <span className="text-gradient">Policy</span>
              </h1>
              <p className="mt-4 text-sm text-muted-foreground">Last updated: August 5, 2026</p>
            </div>
          </Reveal>

          <div className="space-y-6">
            <Reveal>
              <div className="rounded-2xl p-6 md:p-8 glass">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This Privacy Policy explains how FrameForge ("FrameForge", "we", "us") collects, uses, and protects your personal information when you use our AI image generation platform.
                </p>
              </div>
            </Reveal>

            {sections.map((section, i) => (
              <Reveal key={section.title} delay={i * 0.05}>
                <div className="rounded-2xl p-6 md:p-8 glass">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-crimson/40 to-primary/40 grid place-items-center">
                      <section.icon className="h-4 w-4" />
                    </div>
                    <h2 className="font-display text-lg font-semibold">{section.title}</h2>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{section.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
