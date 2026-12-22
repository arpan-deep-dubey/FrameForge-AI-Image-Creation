import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { MouseGlow } from "@/components/site/MouseGlow";
import { Reveal } from "@/components/site/Reveal";
import { FileText, Scale, User, Shield, CreditCard, Lock, AlertTriangle, Mail } from "lucide-react";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      { title: "Terms of Service — FrameForge" },
      { name: "description", content: "Read the Terms of Service for FrameForge, the cinematic AI image generation studio." },
      { property: "og:title", content: "Terms of Service — FrameForge" },
      { property: "og:description", content: "Terms governing your use of FrameForge's AI image generation platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

const sections = [
  {
    icon: Scale,
    title: "1. Acceptance of Terms",
    text: `By accessing or using FrameForge ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service. We may update these terms from time to time, and continued use after changes means you accept the revised terms.`,
  },
  {
    icon: User,
    title: "2. Accounts and Eligibility",
    text: `You must be at least 13 years old to use FrameForge. You are responsible for keeping your account credentials secure and for all activity under your account. Notify us immediately if you suspect unauthorized use.`,
  },
  {
    icon: Shield,
    title: "3. Acceptable Use",
    text: `You may not use FrameForge to generate, store, or distribute content that is illegal, harmful, harassing, discriminatory, sexually explicit involving minors, deceptive, or that infringes the rights of others. We reserve the right to suspend accounts that violate these rules.`,
  },
  {
    icon: FileText,
    title: "4. Intellectual Property",
    text: `You retain ownership of the prompts you submit. Images generated through FrameForge are provided to you under your selected plan's license terms. Free-tier generations are for personal, non-commercial use unless otherwise stated. Paid tiers include a commercial use license for the generations you create.`,
  },
  {
    icon: CreditCard,
    title: "5. Credits, Payments, and Refunds",
    text: `FrameForge operates on a credit system. Credits are purchased in packs or included with subscriptions. Credits have no cash value and are non-refundable except where required by law. Subscription changes take effect at the next billing cycle.`,
  },
  {
    icon: Lock,
    title: "6. Termination",
    text: `You may stop using the Service at any time. We may suspend or terminate your account for violations of these terms or for extended inactivity. Upon termination, your right to use the Service ends immediately.`,
  },
  {
    icon: AlertTriangle,
    title: "7. Disclaimers and Limitation of Liability",
    text: `The Service is provided "as is" without warranties of any kind. FrameForge is not liable for indirect, incidental, or consequential damages arising from your use of the Service. Our total liability is limited to the amount you paid in the 12 months preceding the claim.`,
  },
  {
    icon: Mail,
    title: "8. Contact",
    text: `Questions about these Terms can be sent to support@frameforge.app.`,
  },
];

function TermsPage() {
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
                Terms of <span className="text-gradient">Service</span>
              </h1>
              <p className="mt-4 text-sm text-muted-foreground">Last updated: August 5, 2026</p>
            </div>
          </Reveal>

          <div className="space-y-6">
            <Reveal>
              <div className="rounded-2xl p-6 md:p-8 glass">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  These Terms of Service govern your access to and use of FrameForge's website, applications, and AI image generation services.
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
