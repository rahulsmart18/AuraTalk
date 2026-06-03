"use client";

import Link from "next/link";
import { Flame, LayoutDashboard, MessageCircle, TrendingUp } from "lucide-react";
import type { ProgressData } from "@/types/chat";
import { ProgressRing } from "@/components/ui/progress-ring";
import { weeklyPracticeGrowth } from "@/lib/progress-insights";

export function ChatRailLeft({ progress }: { progress: ProgressData | null }) {
  if (!progress) {
    return (
      <aside className="chat-rail chat-rail--left" aria-label="Coaching summary">
        <p className="text-xs text-muted-foreground/80">Loading…</p>
      </aside>
    );
  }

  const growth = weeklyPracticeGrowth(progress.week);

  return (
    <aside className="chat-rail chat-rail--left" aria-label="Coaching summary">
      <p className="chat-rail__eyebrow">Your growth</p>

      <div className="chat-rail__hero-metric">
        <ProgressRing
          value={progress.confidenceScore}
          label={String(progress.confidenceScore)}
          sublabel="Confidence"
          size={72}
          stroke={6}
        />
        {growth > 0 ? (
          <p className="chat-rail__growth">
            <TrendingUp className="inline h-3 w-3" />
            +{growth}% this week
          </p>
        ) : null}
      </div>

      <ul className="chat-rail__metrics" role="list">
        <li className="chat-rail__metric">
          <Flame className="h-3.5 w-3.5 text-accent" aria-hidden />
          <span>
            <span className="chat-rail__metric-value">{progress.streakCurrent}</span>
            <span className="chat-rail__metric-label">day streak</span>
          </span>
        </li>
        <li className="chat-rail__metric">
          <MessageCircle className="h-3.5 w-3.5 text-primary" aria-hidden />
          <span>
            <span className="chat-rail__metric-value">{progress.totalSessions}</span>
            <span className="chat-rail__metric-label">sessions</span>
          </span>
        </li>
      </ul>

      <Link href="/dashboard" className="chat-rail__text-link">
        <LayoutDashboard className="h-3.5 w-3.5" />
        View dashboard
      </Link>
    </aside>
  );
}
