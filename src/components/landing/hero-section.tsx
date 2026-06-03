"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Star, TrendingUp, Users } from "lucide-react";
import { CtaButton } from "@/components/landing/cta-button";
import { ProgressRing } from "@/components/ui/progress-ring";

const trustPills = [
  "Private practice",
  "No judgment",
  "18+ only",
];

export function HeroSection() {
  return (
    <section className="hero-gradient relative overflow-hidden">
      <div className="page-container max-w-6xl pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="r-grid-split items-center gap-10 laptop:grid-cols-[1.05fr_0.95fr]">
          {/* Pain → Hope → Action */}
          <div className="relative z-10">
            <p className="animate-fade-up text-sm font-medium text-accent">
              For anyone who overthinks, freezes, or replays conversations
            </p>

            <h1 className="animate-fade-up mt-4 text-balance text-fluid-3xl font-extrabold leading-[1.08] tracking-tight">
              Finally feel confident{" "}
              <span className="premium-text">in real conversations</span>
            </h1>

            <p className="animate-fade-up mt-5 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              AuraTalk isn&apos;t another chat app. It&apos;s your private practice
              space to reduce awkwardness, calm anxiety, and get better at talking —
              before the moment that matters.
            </p>

            {/* Emotional pain chips */}
            <ul className="animate-fade-up mt-6 flex flex-wrap gap-2">
              {[
                "Overthinking replies",
                "Awkward silences",
                "Interview nerves",
                "Crush texting panic",
              ].map((item) => (
                <li
                  key={item}
                  className="glass-pill rounded-full px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>

            <div className="animate-fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <CtaButton label="Start Practicing Free" className="w-full sm:w-auto" />
              <Link href="#how" className="w-full sm:w-auto">
                <span className="btn-secondary inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold sm:w-auto">
                  See How It Works
                  <ArrowRight className="h-4 w-4 opacity-70" />
                </span>
              </Link>
            </div>

            <p className="animate-fade-up mt-4 text-sm text-muted-foreground">
              No pressure. No awkwardness. Practice privately.
            </p>

            <div className="animate-fade-up mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {trustPills.map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-success" />
                  {t}
                </span>
              ))}
            </div>

            {/* Social proof */}
            <div className="animate-fade-up glass-card mt-8 flex flex-wrap items-center gap-4 p-4">
              <div className="flex -space-x-2">
                {["M", "D", "P", "J"].map((initial) => (
                  <span
                    key={initial}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-primary-soft text-xs font-bold text-primary"
                  >
                    {initial}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-sm font-medium">
                  Built for shy, nervous &amp; overthinkers
                </p>
                <p className="text-xs text-muted-foreground">
                  <Users className="mr-1 inline h-3 w-3" />
                  2,400+ practice sessions this month (demo)
                </p>
              </div>
            </div>
          </div>

          {/* Hope visual: progress + growth */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="glass-panel relative z-10 overflow-hidden p-6 text-center sm:p-8">
              <div className="absolute inset-x-0 top-0 h-1 premium-gradient" aria-hidden />
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Your confidence journey
              </p>
              <div className="mt-4 flex justify-center">
                <ProgressRing value={78} label="78" sublabel="Confidence" size={140} />
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-muted/50 py-2.5">
                  <p className="text-lg font-bold text-success">+12%</p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Confidence
                  </p>
                </div>
                <div className="rounded-xl bg-accent-soft/80 py-2.5">
                  <p className="text-lg font-bold text-accent">🔥 7</p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Day streak
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 py-2.5">
                  <p className="text-lg font-bold">32</p>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Conversations
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-pretty text-muted-foreground">
                &ldquo;I stopped rehearsing every text. Conversations finally feel
                natural.&rdquo;
              </p>
            </div>

            <div className="animate-float absolute -left-1 top-8 z-20 hidden rounded-2xl border border-success/30 bg-card px-3 py-2 text-xs font-semibold shadow-md sm:block">
              <TrendingUp className="mr-1 inline h-3.5 w-3.5 text-success" />
              +18% this week
            </div>
            <div className="animate-float glass-pill absolute -right-1 bottom-10 z-20 hidden rounded-2xl px-3 py-2 text-xs font-semibold sm:block">
              Less awkwardness
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
