import { Flame, Lock, MessageCircle, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/icon";
import { BADGES, BADGE_MAP } from "@/lib/gamification";
import type { BadgeId, WeeklyPoint } from "@/types/chat";

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "primary" | "accent" | "neutral";
}) {
  const toneClass =
    tone === "accent"
      ? "bg-accent-soft text-accent"
      : tone === "neutral"
        ? "bg-muted text-muted-foreground"
        : "bg-primary-soft text-primary";
  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        {icon ? (
          <span
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-lg",
              toneClass,
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function XPBar({
  level,
  xpIntoLevel,
  xpForNextLevel,
}: {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
}) {
  const pct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));
  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">
          Level <span className="premium-text">{level}</span>
        </span>
        <span className="text-muted-foreground tabular-nums">
          {xpIntoLevel} / {xpForNextLevel} XP
        </span>
      </div>
      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={xpIntoLevel}
        aria-valuemin={0}
        aria-valuemax={xpForNextLevel}
        aria-label={`Level ${level} progress`}
      >
        <div
          className="h-full rounded-full premium-gradient transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {xpForNextLevel - xpIntoLevel} XP to level {level + 1}
      </p>
    </div>
  );
}

export function GrowthPill({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="growth-pill">
      <TrendingUp className="h-3.5 w-3.5" />+{value}%
    </span>
  );
}

export function StreakChip({
  current,
  longest,
}: {
  current: number;
  longest: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-accent/20 bg-card p-4 premium-glow-accent">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <Flame className="h-5 w-5" />
      </span>
      <div>
        <p className="text-2xl font-bold tabular-nums">
          🔥 {current}
          <span className="ml-1 text-sm font-medium text-muted-foreground">
            day{current === 1 ? "" : "s"}
          </span>
        </p>
        <p className="text-xs text-muted-foreground">Best streak: {longest} days</p>
      </div>
    </div>
  );
}

/** Top-of-dashboard emotional summary strip */
export function ProgressSummaryStrip({
  confidenceScore,
  weeklyGrowth,
  streak,
  conversations,
}: {
  confidenceScore: number;
  weeklyGrowth: number;
  streak: number;
  conversations: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 tab:gap-3 tab:grid-cols-4">
      <div className="glass-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Confidence
        </p>
        <p className="mt-1 flex items-center gap-2 text-2xl font-bold">
          {confidenceScore}
          {weeklyGrowth > 0 ? <GrowthPill value={weeklyGrowth} /> : null}
        </p>
      </div>
      <div className="rounded-2xl border border-accent/20 bg-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Streak
        </p>
        <p className="mt-1 text-2xl font-bold">🔥 {streak} days</p>
      </div>
      <div className="glass-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Conversations
        </p>
        <p className="mt-1 flex items-center gap-2 text-2xl font-bold">
          <MessageCircle className="h-5 w-5 text-primary" />
          {conversations}
        </p>
      </div>
      <div className="rounded-2xl border border-success/25 bg-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          You&apos;re improving
        </p>
        <p className="mt-1 text-sm font-semibold text-success">
          Keep practicing — momentum builds confidence.
        </p>
      </div>
    </div>
  );
}

export function WeeklyChart({ data }: { data: WeeklyPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.messages));
  const labels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  return (
    <div className="glass-card p-5">
      <p className="text-sm font-semibold">This week</p>
      <p className="text-xs text-muted-foreground">Messages practiced per day</p>
      <div className="mt-4 flex h-28 items-end justify-between gap-1 sm:h-32 sm:gap-2">
        {data.map((d) => {
          const h = Math.round((d.messages / max) * 100);
          const dow = labels[new Date(`${d.day}T00:00:00Z`).getUTCDay()];
          return (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-full w-full items-end">
                <div
                  className="w-full rounded-t-md transition-all duration-700"
                  style={{
                    height: `${Math.max(4, h)}%`,
                    background:
                      d.messages > 0
                        ? "linear-gradient(180deg, var(--success), color-mix(in oklab, var(--primary) 60%, var(--success)))"
                        : "var(--muted)",
                  }}
                  title={`${d.messages} messages`}
                />
              </div>
              <span className="text-[11px] text-muted-foreground">{dow}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BadgeGrid({ earned }: { earned: BadgeId[] }) {
  const earnedSet = new Set(earned);
  return (
    <div className="grid grid-cols-2 gap-3 tab:grid-cols-3 laptop:grid-cols-4">
      {BADGES.map((b) => {
        const has = earnedSet.has(b.id);
        return (
          <div
            key={b.id}
            className={cn(
              "flex flex-col items-center rounded-2xl border p-4 text-center transition-colors",
              has
                ? "border-accent/30 bg-accent-soft/40 premium-glow-accent"
                : "border-border bg-muted/40 opacity-70",
            )}
          >
            <span
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full",
                has ? "premium-gradient text-white" : "bg-muted text-muted-foreground",
              )}
            >
              {has ? (
                <Icon name={b.icon} className="h-5 w-5" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
            </span>
            <p className="mt-2 text-xs font-semibold">{b.title}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              {b.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export { BADGE_MAP };
