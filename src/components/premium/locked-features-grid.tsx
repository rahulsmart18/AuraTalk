"use client";

import { BarChart3, Heart, Lock, Sparkles } from "lucide-react";
import { usePremium } from "@/components/premium/premium-provider";
import { cn } from "@/lib/utils";

const LOCKED_FEATURES = [
  {
    icon: Heart,
    title: "Crush Texting Coach",
    description: "Practice playful, respectful texting without the panic spiral.",
  },
  {
    icon: BarChart3,
    title: "Deep Confidence Analytics",
    description: "See patterns in how you communicate and where you grow fastest.",
  },
  {
    icon: Sparkles,
    title: "Personalized Conversation Strategy",
    description: "Coaching tailored to your goals, nerves, and style.",
  },
];

export function LockedFeaturesGrid({ className }: { className?: string }) {
  const { isPro, openUpgrade } = usePremium();

  if (isPro) return null;

  return (
    <div className={cn("r-grid-1-2-4", className)}>
      {LOCKED_FEATURES.map((f) => (
        <button
          key={f.title}
          type="button"
          onClick={() =>
            openUpgrade(`Unlock ${f.title} with AuraTalk Pro`)
          }
          className="locked-feature-card group relative overflow-hidden rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="locked-feature-blur pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent transition-colors group-hover:bg-accent/20">
                <f.icon className="h-5 w-5" />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent">
                <Lock className="h-3 w-3" />
                Pro
              </span>
            </div>
            <h3 className="mt-4 font-semibold">{f.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.description}</p>
            <p className="mt-4 text-sm font-semibold premium-text opacity-0 transition-opacity group-hover:opacity-100">
              Unlock with AuraTalk Pro →
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
