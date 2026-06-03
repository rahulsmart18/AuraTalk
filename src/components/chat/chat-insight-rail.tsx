"use client";

import Link from "next/link";
import { BarChart3, Crown, Sparkles } from "lucide-react";
import { usePremium } from "@/components/premium/premium-provider";
import type { CommunicationMemory } from "@/types/chat";

const TIPS = [
  "Ask one curious question per few messages.",
  "Shorter replies often sound more confident.",
  "Match their energy — don't rush intimacy.",
  "It's okay to pause. Silence builds calm.",
];

type Props = {
  messageCount: number;
  memory: CommunicationMemory | null;
  usage: { used: number; limit: number } | null;
  onFeedback: () => void;
  onUpgrade: () => void;
  feedbackDisabled: boolean;
  busy: boolean;
};

export function ChatInsightRail({
  messageCount,
  memory,
  usage,
  onFeedback,
  onUpgrade,
  feedbackDisabled,
  busy,
}: Props) {
  const { isPro } = usePremium();
  const tip = TIPS[messageCount % TIPS.length];
  const pct =
    usage && usage.limit > 0
      ? Math.min(100, Math.round((usage.used / usage.limit) * 100))
      : 0;

  return (
    <aside className="chat-rail chat-rail--right" aria-label="Coaching actions">
      <p className="chat-rail__eyebrow">Coach</p>

      <div className="chat-rail__soft-card">
        <Sparkles className="h-4 w-4 text-accent" aria-hidden />
        <p className="text-sm leading-relaxed text-foreground/90">
          {memory?.coachingSummary
            ? memory.coachingSummary.slice(0, 140) +
              (memory.coachingSummary.length > 140 ? "…" : "")
            : tip}
        </p>
      </div>

      {!isPro ? (
        <div className="chat-rail__soft-card chat-rail__soft-card--flat">
          <p className="text-[11px] font-semibold text-foreground">Pro (demo)</p>
          <ul className="mt-1 space-y-0.5 text-[10px] text-muted-foreground">
            <li>Unlimited chat history</li>
            <li>Deep communication insights</li>
            <li>Personalized coaching roadmap</li>
          </ul>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onFeedback}
        disabled={feedbackDisabled || busy}
        className="chat-rail__cta"
        aria-busy={busy}
      >
        <BarChart3 className="h-4 w-4" />
        <span>Get conversation feedback</span>
      </button>

      {usage && usage.limit > 0 ? (
        <div className="chat-rail__soft-card chat-rail__soft-card--flat">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">Today&apos;s practice</p>
            <p className="text-[11px] tabular-nums text-muted-foreground">
              {usage.used}/{usage.limit}
            </p>
          </div>
          <div className="chat-rail__bar">
            <div className="chat-rail__bar-fill" style={{ width: `${Math.max(4, pct)}%` }} />
          </div>
        </div>
      ) : null}

      {!isPro ? (
        <button type="button" onClick={onUpgrade} className="chat-rail__pro">
          <Crown className="h-4 w-4 shrink-0 text-accent" />
          <span>
            <span className="text-xs font-semibold text-foreground">AuraTalk Pro</span>
            <span className="block text-[11px] text-muted-foreground">
              Unlimited practice
            </span>
          </span>
        </button>
      ) : (
        <Link href="/pricing" className="chat-rail__text-link justify-center">
          Pro · Manage plan
        </Link>
      )}
    </aside>
  );
}
