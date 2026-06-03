import type { BadgeId } from "@/types/chat";

// --- Economy / limits -------------------------------------------------------
export const FREE_DAILY_MESSAGE_LIMIT = 20;
export const XP_PER_MESSAGE = 12;
export const XP_PER_ANALYSIS = 40;
export const XP_STREAK_BONUS = 15;

/** Compute level, progress into the level, and XP needed for the next level. */
export function levelInfo(xp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
} {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let step = 100;
  while (remaining >= step) {
    remaining -= step;
    level += 1;
    step += 50;
  }
  return { level, xpIntoLevel: remaining, xpForNextLevel: step };
}

// --- Badges -----------------------------------------------------------------
export type BadgeMeta = {
  id: BadgeId;
  title: string;
  description: string;
  icon: string; // lucide-react name
};

export const BADGES: BadgeMeta[] = [
  { id: "first_words", title: "First Words", description: "Sent your first message.", icon: "MessageCircle" },
  { id: "ice_breaker", title: "Ice Breaker", description: "Exchanged 10 messages.", icon: "Snowflake" },
  { id: "streak_3", title: "Warming Up", description: "Practiced 3 days in a row.", icon: "Flame" },
  { id: "streak_7", title: "On Fire", description: "A full 7-day streak.", icon: "Zap" },
  { id: "analyst", title: "Self-Aware", description: "Ran your first coaching analysis.", icon: "BarChart3" },
  { id: "centurion", title: "Centurion", description: "Reached 100 messages practiced.", icon: "Trophy" },
  {
    id: "confident_texter",
    title: "Confident Texter",
    description: "Hit an 80+ confidence score in chat.",
    icon: "Sparkles",
  },
  { id: "smooth_talker", title: "Smooth Talker", description: "Hit an 80+ communication score.", icon: "Star" },
];

export const BADGE_MAP: Record<BadgeId, BadgeMeta> = BADGES.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<BadgeId, BadgeMeta>,
);

const LEGACY_BADGE_IDS: Record<string, BadgeId> = {
  confident_voice: "confident_texter",
};

/** Map stored badge ids from older app versions. */
export function normalizeBadgeIds(badges: string[]): BadgeId[] {
  const out = new Set<BadgeId>();
  for (const id of badges) {
    const mapped = (LEGACY_BADGE_IDS[id] ?? id) as BadgeId;
    if (mapped in BADGE_MAP) out.add(mapped);
  }
  return [...out];
}

type BadgeInput = {
  totalMessages: number;
  totalAnalyses: number;
  streakLongest: number;
  confidenceScore: number;
  communicationScore: number;
};

/** Return all badge ids the user qualifies for given their stats. */
export function evaluateBadges(stats: BadgeInput): BadgeId[] {
  const earned: BadgeId[] = [];
  if (stats.totalMessages >= 1) earned.push("first_words");
  if (stats.totalMessages >= 10) earned.push("ice_breaker");
  if (stats.streakLongest >= 3) earned.push("streak_3");
  if (stats.streakLongest >= 7) earned.push("streak_7");
  if (stats.totalAnalyses >= 1) earned.push("analyst");
  if (stats.totalMessages >= 100) earned.push("centurion");
  if (stats.confidenceScore >= 80) earned.push("confident_texter");
  if (stats.communicationScore >= 80) earned.push("smooth_talker");
  return earned;
}

/** UTC day string, e.g. 2026-06-02. Days are the unit for streaks + usage. */
export function dayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** Difference in whole days between two YYYY-MM-DD keys (b - a). */
export function dayDiff(a: string, b: string): number {
  const da = Date.parse(`${a}T00:00:00Z`);
  const db = Date.parse(`${b}T00:00:00Z`);
  return Math.round((db - da) / 86_400_000);
}
