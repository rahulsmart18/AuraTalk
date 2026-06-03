"use client";

import { Crown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  message: string;
  onUpgrade: () => void;
  onDismiss?: () => void;
  className?: string;
};

/** Progress-based upgrade prompt — ethical, dismissible. */
export function ProgressUpgradeNudge({
  message,
  onUpgrade,
  onDismiss,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-accent/25 bg-card p-4 sm:p-5 premium-glow-accent",
        className,
      )}
      role="status"
    >
      <div className="absolute inset-y-0 left-0 w-1 premium-gradient" aria-hidden />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:pl-2">
        <div className="pr-8 sm:pr-0">
          <p className="text-sm font-semibold leading-snug sm:text-base">
            {message}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button size="sm" onClick={onUpgrade} className="cta-primary">
            <Crown className="h-4 w-4" />
            Upgrade to Pro
          </Button>
          {onDismiss ? (
            <Button size="sm" variant="ghost" onClick={onDismiss}>
              Continue Free
            </Button>
          ) : null}
        </div>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="absolute right-3 top-3 rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
