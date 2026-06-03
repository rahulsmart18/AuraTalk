"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Crown, MessageCircle, Sparkles, Target, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/components/auth-provider";
import { usePremium } from "@/components/premium/premium-provider";
import { ProgressUpgradeNudge } from "@/components/premium/progress-upgrade-nudge";
import { apiRequest } from "@/lib/api-client";
import {
  shouldOfferUpgrade,
  upgradeNudgeMessage,
  weeklyPracticeGrowth,
} from "@/lib/progress-insights";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  StatCard,
  StreakChip,
  WeeklyChart,
  XPBar,
  BadgeGrid,
  ProgressSummaryStrip,
} from "@/components/gamification";
import type { ProgressData } from "@/types/chat";

const NUDGE_KEY = "auratalk-upgrade-nudge-dismissed";

export default function DashboardPage() {
  const router = useRouter();
  const { user, status } = useAuth();
  const { isPro, openUpgrade } = usePremium();
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);

  useEffect(() => {
    try {
      setNudgeDismissed(localStorage.getItem(NUDGE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?next=/dashboard");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiRequest<{ progress: ProgressData }>("/api/progress");
        if (!cancelled) setProgress(data.progress);
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  return (
    <AppShell>
      <main id="main" className="page-container flex-1 overflow-y-auto py-6 tab:py-8 laptop:py-10 desktop:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-fluid-2xl font-bold tracking-tight">
              {user ? `Hey ${user.name.split(" ")[0]},` : "Your progress"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              You&apos;re improving — here&apos;s the proof.
            </p>
          </div>
          {!isPro ? (
            <Button onClick={() => openUpgrade("You're improving — go deeper with Pro")}>
              <Crown className="h-4 w-4" />
              Upgrade to Pro
            </Button>
          ) : null}
        </div>

        {loading || !progress ? (
          <DashboardSkeleton />
        ) : (
          <div className="mt-8 space-y-6">
            {!isPro && shouldOfferUpgrade(progress) && !nudgeDismissed ? (
              <ProgressUpgradeNudge
                message={upgradeNudgeMessage(progress)}
                onUpgrade={() =>
                  openUpgrade(upgradeNudgeMessage(progress))
                }
                onDismiss={() => {
                  try {
                    localStorage.setItem(NUDGE_KEY, "1");
                  } catch {
                    /* ignore */
                  }
                  setNudgeDismissed(true);
                }}
              />
            ) : null}

            <ProgressSummaryStrip
              confidenceScore={progress.confidenceScore}
              weeklyGrowth={weeklyPracticeGrowth(progress.week)}
              streak={progress.streakCurrent}
              conversations={progress.totalSessions}
            />

            {/* Scores + streak */}
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 tab:gap-4 tab:grid-cols-4">
              <div className="glass-card flex flex-col items-center justify-center p-4 sm:p-5">
                <ProgressRing
                  value={progress.confidenceScore}
                  label={String(progress.confidenceScore)}
                  sublabel="Confidence"
                />
              </div>
              <div className="glass-card flex flex-col items-center justify-center p-4 sm:p-5">
                <ProgressRing
                  value={progress.communicationScore}
                  label={String(progress.communicationScore)}
                  sublabel="Communication"
                  tone="accent"
                />
              </div>
              <div className="grid gap-3 min-[420px]:col-span-2 tab:gap-4 tab:col-span-2">
                <XPBar
                  level={progress.level}
                  xpIntoLevel={progress.xpIntoLevel}
                  xpForNextLevel={progress.xpForNextLevel}
                />
                <StreakChip
                  current={progress.streakCurrent}
                  longest={progress.streakLongest}
                />
              </div>
            </div>

            {/* Stats row */}
            <div className="grid gap-4 tab:grid-cols-2 laptop:grid-cols-4">
              <StatCard
                label="Messages"
                value={progress.totalMessages}
                hint="total practiced"
                icon={<MessageCircle className="h-4 w-4" />}
              />
              <StatCard
                label="Sessions"
                value={progress.totalSessions}
                hint="conversations started"
                icon={<Sparkles className="h-4 w-4" />}
                tone="accent"
              />
              <StatCard
                label="Analyses"
                value={progress.totalAnalyses}
                hint="coaching reports"
                icon={<Target className="h-4 w-4" />}
                tone="neutral"
              />
              <StatCard
                label="Total XP"
                value={progress.xp}
                hint={`Level ${progress.level}`}
                icon={<TrendingUp className="h-4 w-4" />}
              />
            </div>

            {/* Usage + week */}
            <div className="grid gap-4 laptop:grid-cols-3">
              <div className="laptop:col-span-2">
                <WeeklyChart data={progress.week} />
              </div>
              <UsageCard progress={progress} isPro={isPro} onUpgrade={() => openUpgrade()} />
            </div>

            {/* Badges */}
            <div>
              <h2 className="mb-3 text-lg font-semibold">Achievements</h2>
              <BadgeGrid earned={progress.badges} />
            </div>
          </div>
        )}
      </main>
    </AppShell>
  );
}

function UsageCard({
  progress,
  isPro,
  onUpgrade,
}: {
  progress: ProgressData;
  isPro: boolean;
  onUpgrade: () => void;
}) {
  if (isPro) {
    return (
      <div className="flex flex-col justify-center rounded-2xl border border-primary/30 bg-primary-soft/50 p-5">
        <Crown className="h-6 w-6 text-primary" />
        <p className="mt-3 font-semibold">Pro · Unlimited practice</p>
        <p className="mt-1 text-sm text-muted-foreground">
          No daily limits. Practice as much as you want.
        </p>
      </div>
    );
  }

  const { used, limit } = progress.usage;
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <div className="glass-card flex flex-col p-5">
      <p className="text-sm font-semibold">Today&apos;s free practice</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {used} / {limit} messages used
      </p>
      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={used}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-label="Daily practice messages used"
      >
        <div
          className="h-full rounded-full premium-gradient transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <Button className="mt-4" size="sm" onClick={onUpgrade}>
        <Crown className="h-4 w-4" />
        Go unlimited with Pro
      </Button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mt-8 space-y-6">
      <div className="grid gap-4 tab:grid-cols-4">
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44 tab:col-span-2" />
      </div>
      <div className="grid gap-4 tab:grid-cols-2 laptop:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-48" />
    </div>
  );
}
