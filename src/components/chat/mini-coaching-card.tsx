"use client";

import { Sparkles, TrendingUp } from "lucide-react";
import type { MiniCoachInsight } from "@/types/chat";
import { cn } from "@/lib/utils";

function ScorePill({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: number;
  tone?: "primary" | "accent" | "success";
}) {
  const toneClass =
    tone === "success"
      ? "border-success/30 bg-success/10 text-success"
      : tone === "accent"
        ? "border-accent/30 bg-accent-soft text-accent"
        : "border-primary/30 bg-primary-soft text-primary";

  return (
    <div className={cn("rounded-lg border px-2 py-1.5 text-center", toneClass)}>
      <p className="text-[10px] font-medium uppercase tracking-wide opacity-80">
        {label}
      </p>
      <p className="text-sm font-bold tabular-nums">{value}</p>
    </div>
  );
}

export function MiniCoachingCard({ insight }: { insight: MiniCoachInsight }) {
  return (
    <div className="w-full max-w-[min(92%,24rem)] rounded-2xl border border-accent/25 bg-card p-3.5 premium-glow-accent sm:mx-auto sm:max-w-[min(85%,28rem)] sm:p-4">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg premium-gradient text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold">Quick coaching snapshot</p>
          <p className="text-xs text-muted-foreground">You&apos;re building momentum</p>
        </div>
        <span className="ml-auto growth-pill">
          <TrendingUp className="h-3 w-3" />
          Live
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-5">
        <ScorePill label="Confidence" value={insight.confidenceScore} tone="success" />
        <ScorePill label="Respect" value={insight.respectScore} />
        <ScorePill label="Flow" value={insight.flowScore} tone="accent" />
        <ScorePill label="Clarity" value={insight.clarityScore} />
        <ScorePill label="Tone" value={insight.toneScore} tone="accent" />
      </div>

      {insight.tips.length > 0 ? (
        <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
          {insight.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-accent" />
              {tip}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
