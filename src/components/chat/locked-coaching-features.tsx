"use client";

import { BarChart3, Heart, Lock, MessageCircle, Sparkles } from "lucide-react";
import { usePremium } from "@/components/premium/premium-provider";
import { cn } from "@/lib/utils";

const ITEMS = [
  { icon: BarChart3, title: "Deep Confidence Analysis", pro: true },
  { icon: Sparkles, title: "Advanced Conversation Coaching", pro: true },
  { icon: MessageCircle, title: "Unlimited Daily Chat", pro: true },
  { icon: Heart, title: "Personalized Conversation Strategy", pro: true },
];

export function LockedCoachingFeatures({ compact }: { compact?: boolean }) {
  const { isPro, openUpgrade } = usePremium();
  if (isPro) return null;

  return (
    <div className={cn("space-y-2", compact ? "" : "mt-4")}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Pro coaching tools
      </p>
      {ITEMS.map((item) => (
        <button
          key={item.title}
          type="button"
          onClick={() => openUpgrade(`Unlock ${item.title}`)}
          className="locked-feature-card group relative w-full overflow-hidden rounded-xl border p-3 text-left transition-all"
        >
          <div className="locked-feature-blur pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <item.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{item.title}</p>
              <p className="text-[10px] font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
                Unlock with AuraTalk Pro
              </p>
            </div>
            <Lock className="h-3.5 w-3.5 shrink-0 text-accent" />
          </div>
        </button>
      ))}
    </div>
  );
}
