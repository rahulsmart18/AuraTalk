import Link from "next/link";
import {
  Brain,
  Clock,
  Ear,
  Heart,
  Lock,
  MessageSquareDashed,
  Quote,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { HeroSection } from "@/components/landing/hero-section";
import { CtaButton } from "@/components/landing/cta-button";
import { ChatPreview } from "@/components/landing/chat-preview";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { PricingCards } from "@/components/premium/pricing-cards";
import { LockedFeaturesGrid } from "@/components/premium/locked-features-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { Card } from "@/components/ui/card";
import { PremiumBadge } from "@/components/ui/premium-badge";
import { Icon } from "@/components/icon";
import { SCENARIOS } from "@/lib/scenarios";

const pains = [
  {
    icon: Brain,
    text: "Do you overthink every reply before you hit send?",
  },
  {
    icon: Ear,
    text: "Does awkward silence make you freeze mid-conversation?",
  },
  {
    icon: MessageSquareDashed,
    text: "Nervous talking to someone you actually like?",
  },
  {
    icon: RefreshCw,
    text: "Replay interviews and chats in your head for hours?",
  },
];

const solutions = [
  {
    icon: Lock,
    title: "Completely private",
    body: "Practice without anyone watching. Your growth stays yours.",
  },
  {
    icon: Heart,
    title: "Zero judgment",
    body: "Mess up freely — that's how real confidence is built.",
  },
  {
    icon: Clock,
    title: "Your own pace",
    body: "Two minutes or twenty. Practice when nerves hit.",
  },
  {
    icon: Sparkles,
    title: "Confidence coaching",
    body: "Gentle feedback that helps you communicate better, not lectured.",
  },
];

const testimonials = [
  {
    name: "Maya, 24",
    quote:
      "I stopped rehearsing texts for an hour. Conversations finally feel natural.",
  },
  {
    name: "Daniel, 29",
    quote:
      "Interview practice here calmed my nerves. I walked in actually ready.",
  },
  {
    name: "Priya, 21",
    quote:
      "A safe place to be awkward first — so I'm less awkward in real life.",
  },
];

export default function LandingPage() {
  return (
    <MarketingShell>
      <main id="main" className="flex-1">
        {/* 1) Emotional Hero */}
        <HeroSection />

        {/* 2) Communication Pain Points */}
        <section className="section-muted section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="You're not alone"
              title="Communication anxiety is more common than you think"
              description="Overthinking, awkward pauses, and fear of saying the wrong thing — millions feel this. You just need a safe place to practice."
            />
            <div className="r-grid-1-2-4 mt-10">
              {pains.map((p) => (
                <Card key={p.text} className="card-hover border-accent/10 p-5">
                  <p.icon className="h-6 w-6 text-accent" />
                  <p className="mt-3 text-sm font-medium leading-relaxed">
                    {p.text}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 3) Safe Practice Environment */}
        <section id="how" className="section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="Hope"
              title="A safe space to become better at talking"
              description="No stakes. No embarrassment. Just practice — until real conversations feel lighter."
            />
            <div className="r-grid-1-2-4 mt-10">
              {solutions.map((s) => (
                <Card key={s.title} className="card-hover p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {s.body}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 4) Real-Life Practice Scenarios */}
        <section className="section-muted section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="Practice"
              title="Rehearse the conversations that stress you out"
              description="Friendly chat, shy mode, interviews, crush texting — practice what you'll face in real life."
            />
            <div className="r-grid-1-2-3 mt-10">
              {SCENARIOS.map((s) => (
                <Card
                  key={s.id}
                  className="card-hover relative p-5"
                >
                  {s.premium ? (
                    <PremiumBadge className="absolute right-4 top-4" />
                  ) : null}
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {s.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 5) Demo AI Conversation Preview */}
        <section className="section-spacing">
          <div className="page-container r-grid-split max-w-6xl">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Experience"
                title="Practice that feels human — not robotic"
                description="Warm, realistic replies that help you find your words. You're building communication skill, not chatting with a bot."
              />
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Reduce awkwardness through low-pressure reps",
                  "Build confidence before the real moment",
                  "Get gentle coaching when you're stuck",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-success/15 text-success">
                      <Sparkles className="h-3 w-3" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-7">
                <CtaButton label="Start Practicing Free" />
              </div>
            </div>
            <ChatPreview />
          </div>
        </section>

        {/* 6) Progress Dashboard Preview */}
        <section className="section-muted section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="Progress"
              title="Watch your confidence grow — and feel it"
              description="Scores, streaks, weekly growth, and badges. Small wins that make you want to come back tomorrow."
            />
            <div className="mx-auto mt-10 max-w-4xl">
              <DashboardPreview />
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
              <span className="growth-pill">
                <TrendingUp className="h-3.5 w-3.5" /> +12% confidence
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                🔥 Daily streaks
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                32 conversations completed
              </span>
            </div>
          </div>
        </section>

        {/* 7) Testimonials */}
        <section className="section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="Social proof"
              title="People like you are getting better at talking"
            />
            <div className="r-grid-1-3 mt-10">
              {testimonials.map((t) => (
                <Card key={t.name} className="p-6">
                  <Quote className="h-6 w-6 text-accent" />
                  <p className="mt-3 text-sm leading-relaxed">{t.quote}</p>
                  <p className="mt-4 text-sm font-semibold">{t.name}</p>
                  <div className="mt-1 flex gap-0.5 text-accent">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-muted-foreground">
              Illustrative reviews for this product demo.
            </p>
          </div>
        </section>

        {/* 8) Pricing (Demo) */}
        <section id="pricing" className="section-muted section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="Upgrade when ready"
              title="Start free. Go deeper when you feel the progress."
              description="Build the habit on Starter. Unlock unlimited practice and advanced coaching when it feels right."
            />
            <div className="mt-10">
              <PricingCards />
            </div>
            <p className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 text-center text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-success" />
              Demo checkout only — no real payment processed.
            </p>
          </div>
        </section>

        {/* 9) Premium Feature Preview */}
        <section className="section-spacing">
          <div className="page-container max-w-6xl">
            <SectionHeading
              eyebrow="AuraTalk Pro"
              title="Unlock deeper coaching when you're ready"
              description="See what's waiting when you've built momentum — unlimited practice and tools that go further."
            />
            <LockedFeaturesGrid className="mt-10" />
          </div>
        </section>

        {/* 10) Strong CTA */}
        <section className="section-spacing pb-20 tab:pb-24 laptop:pb-28">
          <div className="glass-panel page-container max-w-3xl px-5 py-10 text-center sm:px-10 sm:py-14">
            <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Your next conversation doesn&apos;t have to feel scary.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-pretty text-muted-foreground">
              Practice privately. Build confidence. Communicate better — one
              conversation at a time.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CtaButton label="Start Practicing Free" />
              <Link href="#pricing">
                <span className="btn-secondary inline-flex h-12 items-center rounded-xl px-6 text-sm font-semibold">
                  Compare plans
                </span>
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              No pressure. No awkwardness. Practice privately.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 py-8">
        <div className="page-container flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} AuraTalk — practice with confidence.</p>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/pricing" className="hover:text-foreground">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <span>18+</span>
          </div>
        </div>
      </footer>
    </MarketingShell>
  );
}
