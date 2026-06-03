"use client";

import Link from "next/link";
import { Target, Sparkles } from "lucide-react";
import type { ProgressData } from "@/types/chat";
import { ProgressRing } from "@/components/ui/progress-ring";
import { LockedCoachingFeatures } from "@/components/chat/locked-coaching-features";
import { weeklyPracticeGrowth } from "@/lib/progress-insights";
import { cn } from "@/lib/utils";

const TIPS = [
  "Ask one curious question per few messages.",
  "Shorter replies often sound more confident.",
  "Match their energy — don't rush intimacy.",
  "It's okay to pause. Silence practice builds calm.",
];

export function ChatCoachingSidebar({
  progress,
  messageCount,
  compact = false,
}: {
  progress: ProgressData | null;
  messageCount: number;
  /** Narrower layout for laptop — hides long Pro list */
  compact?: boolean;
}) {
  const tip = TIPS[messageCount % TIPS.length];
  const growth = progress ? weeklyPracticeGrowth(progress.week) : 0;

  return (
    <aside
      className={cn(
        "chat-coach-panel flex w-full min-h-0 flex-col rounded-2xl",
        compact ? "gap-3 p-3" : "gap-4 p-4",
      )}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide premium-text">
          Confidence coach
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          You&apos;re practicing real conversations — and improving.
        </p>
      </div>

      {progress ? (
        <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
          <ProgressRing
            value={progress.confidenceScore}
            label={String(progress.confidenceScore)}
            sublabel="Confidence"
            size={100}
            stroke={8}
          />
          {growth > 0 ? (
            <p className="mt-2 text-xs font-semibold text-success">
              ↑ {growth}% practice rhythm this week
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="rounded-xl border border-accent/20 bg-accent-soft/40 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Coach insight
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {tip}
        </p>
      </div>

      {compact ? (
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Pro coaching tools unlock deeper analysis — see{" "}
          <Link href="/pricing" className="font-semibold text-primary hover:underline">
            plans
          </Link>
          .
        </p>
      ) : (
        <LockedCoachingFeatures />
      )}

      <Link
        href="/dashboard"
        className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
      >
        <Target className="h-3.5 w-3.5" />
        Open progress dashboard
      </Link>
    </aside>
  );
}
