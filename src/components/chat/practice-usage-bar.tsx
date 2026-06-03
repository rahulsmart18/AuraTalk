"use client";

import { Crown, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

type Usage = { used: number; limit: number };

export function PracticeUsageBar({
  usage,
  onUpgrade,
  variant = "default",
}: {
  usage: Usage;
  onUpgrade: () => void;
  variant?: "default" | "compact";
}) {
  const pct = Math.min(100, Math.round((usage.used / usage.limit) * 100));
  const nearLimit = pct >= 75;
  const almostThere = pct >= 90;

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "rounded-xl border px-3 py-2.5",
          nearLimit
            ? "border-accent/30 bg-accent-soft/20"
            : "border-border/80 bg-card/60",
        )}
      >
        <p className="text-xs font-semibold text-foreground">Today&apos;s practice</p>
        <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
          {usage.used} / {usage.limit} messages
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              nearLimit ? "premium-gradient" : "bg-success",
            )}
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        {nearLimit ? (
          <button
            type="button"
            onClick={onUpgrade}
            className="mt-2 text-[11px] font-semibold text-accent hover:underline"
          >
            Unlock unlimited →
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3 transition-colors",
        nearLimit
          ? "border-accent/35 bg-accent-soft/30 premium-glow-accent"
          : "border-border bg-card",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">
          {almostThere ? (
            <>
              Almost there <Flame className="inline h-4 w-4 text-accent" />
            </>
          ) : usage.used > 0 ? (
            <>
              You&apos;re improving <Flame className="inline h-4 w-4 text-accent" />
            </>
          ) : (
            "Ready to practice"
          )}
        </p>
        <span className="text-xs tabular-nums text-muted-foreground">
          {usage.used} of {usage.limit} free practices today
        </span>
      </div>

      <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            nearLimit ? "premium-gradient animate-pulse-soft" : "bg-success",
          )}
          style={{ width: `${Math.max(4, pct)}%` }}
        />
      </div>

      {nearLimit ? (
        <button
          type="button"
          onClick={onUpgrade}
          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-accent/40 bg-card py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft sm:w-auto sm:px-4"
        >
          <Crown className="h-3.5 w-3.5" />
          Unlock unlimited conversations with AuraTalk Pro
        </button>
      ) : null}
    </div>
  );
}
