import type { ProgressData, WeeklyPoint } from "@/types/chat";

/** Compare recent vs earlier days in the rolling week chart. */
export function weeklyPracticeGrowth(week: WeeklyPoint[]): number {
  if (week.length < 4) return 0;
  const first = week.slice(0, 3).reduce((s, d) => s + d.messages, 0);
  const last = week.slice(-3).reduce((s, d) => s + d.messages, 0);
  if (first === 0) return last > 0 ? 100 : 0;
  return Math.round(((last - first) / first) * 100);
}

export function shouldOfferUpgrade(progress: ProgressData): boolean {
  return (
    progress.confidenceScore >= 35 ||
    progress.totalMessages >= 12 ||
    progress.streakCurrent >= 3 ||
    progress.totalAnalyses >= 1
  );
}

export function upgradeNudgeMessage(progress: ProgressData): string {
  const growth = weeklyPracticeGrowth(progress.week);
  if (growth >= 10) {
    return `You improved your practice rhythm by ${growth}% this week. Unlock unlimited coaching and go deeper.`;
  }
  if (progress.streakCurrent >= 3) {
    return `${progress.streakCurrent}-day streak — you're building real momentum. Unlock unlimited practice and advanced coaching.`;
  }
  if (progress.confidenceScore >= 40) {
    return `Your confidence score hit ${progress.confidenceScore}. Unlock deeper insights and unlimited practice.`;
  }
  return "You're making progress. Unlock unlimited practice and advanced coaching with Pro.";
}
