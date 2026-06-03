"use client";

import Link from "next/link";
import { Flame, MessageCircle, TrendingUp } from "lucide-react";
import type { ProgressData } from "@/types/chat";
import { weeklyPracticeGrowth } from "@/lib/progress-insights";
import { GrowthPill } from "@/components/gamification";
import { cn } from "@/lib/utils";

export function ChatProgressStrip({
  progress,
  className,
}: {
  progress: ProgressData | null;
  className?: string;
}) {
  if (!progress) return null;

  const growth = weeklyPracticeGrowth(progress.week);

  return (
    <div
      className={cn(
        "shrink-0 border-b border-border/50 bg-background/80 backdrop-blur-md laptop:hidden",
        className,
      )}
    >
      <div className="page-container py-1.5">
        <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-0.5">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
            <Flame className="h-3.5 w-3.5" />
            {progress.streakCurrent}d streak
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
            <TrendingUp className="h-3.5 w-3.5" />
            Conf. {progress.confidenceScore}
            {growth > 0 ? ` +${growth}%` : ""}
          </span>
          <span className="glass-pill inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5 text-primary" />
            {progress.totalSessions} sessions
          </span>
          {growth > 0 ? (
            <span className="shrink-0">
              <GrowthPill value={growth} />
            </span>
          ) : null}
        </div>
        <Link
          href="/dashboard"
          className="mt-1 inline-block text-[11px] font-semibold premium-text"
        >
          Full progress →
        </Link>
      </div>
    </div>
  );
}
