import type { HydratedDocument } from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import { Progress, type ProgressDoc } from "@/lib/db/models";

type ProgressDocument = HydratedDocument<ProgressDoc>;
import type { Plan, ProgressData, BadgeId, WeeklyPoint } from "@/types/chat";
import {
  FREE_DAILY_MESSAGE_LIMIT,
  XP_PER_MESSAGE,
  XP_PER_ANALYSIS,
  XP_STREAK_BONUS,
  levelInfo,
  evaluateBadges,
  normalizeBadgeIds,
  dayKey,
  dayDiff,
} from "@/lib/gamification";

const HISTORY_CAP = 60;

export async function getOrCreateProgress(
  userId: string,
): Promise<ProgressDocument> {
  await connectToDatabase();
  const existing = await Progress.findOne({ userId });
  if (existing) return existing;
  return Progress.create({ userId });
}

function bumpHistory(
  doc: ProgressDocument,
  day: string,
  messages: number,
  xp: number,
) {
  const entry = doc.history.find((h) => h.day === day);
  if (entry) {
    entry.messages += messages;
    entry.xp += xp;
  } else {
    doc.history.push({ day, messages, xp });
    if (doc.history.length > HISTORY_CAP) {
      doc.history.splice(0, doc.history.length - HISTORY_CAP);
    }
  }
}

function syncBadges(doc: ProgressDocument) {
  const earned = evaluateBadges({
    totalMessages: doc.totalMessages,
    totalAnalyses: doc.totalAnalyses,
    streakLongest: doc.streakLongest,
    confidenceScore: doc.confidenceScore,
    communicationScore: doc.communicationScore,
  });
  const merged = normalizeBadgeIds([...(doc.badges ?? []), ...earned]);
  doc.badges = merged;
}

/** Free-tier peek: is the user allowed to send another practice message? */
export async function checkUsage(
  userId: string,
  plan: Plan,
): Promise<{ allowed: boolean; used: number; limit: number; remaining: number }> {
  if (plan === "pro") {
    return { allowed: true, used: 0, limit: -1, remaining: -1 };
  }
  const doc = await getOrCreateProgress(userId);
  const today = dayKey();
  const used = doc.usageDay === today ? doc.usageMessages : 0;
  const remaining = Math.max(0, FREE_DAILY_MESSAGE_LIMIT - used);
  return {
    allowed: used < FREE_DAILY_MESSAGE_LIMIT,
    used,
    limit: FREE_DAILY_MESSAGE_LIMIT,
    remaining,
  };
}

/** Record a practice exchange: updates streak, usage, XP, totals, badges. */
export async function recordPractice(
  userId: string,
  messages = 1,
): Promise<ProgressDocument> {
  const doc = await getOrCreateProgress(userId);
  const today = dayKey();

  let gainedXp = XP_PER_MESSAGE * messages;

  // Streak: only changes on the first practice of a new day.
  if (doc.lastPracticeDay !== today) {
    const diff = doc.lastPracticeDay ? dayDiff(doc.lastPracticeDay, today) : null;
    doc.streakCurrent = diff === 1 ? doc.streakCurrent + 1 : 1;
    doc.streakLongest = Math.max(doc.streakLongest, doc.streakCurrent);
    doc.lastPracticeDay = today;
    gainedXp += XP_STREAK_BONUS;
  }

  // Daily usage meter.
  if (doc.usageDay !== today) {
    doc.usageDay = today;
    doc.usageMessages = 0;
  }
  doc.usageMessages += messages;

  doc.totalMessages += messages;
  doc.xp += gainedXp;
  bumpHistory(doc, today, messages, gainedXp);
  syncBadges(doc);

  await doc.save();
  return doc;
}

export async function recordSessionStarted(userId: string): Promise<void> {
  const doc = await getOrCreateProgress(userId);
  doc.totalSessions += 1;
  await doc.save();
}

/** Blend a fresh analysis score into the rolling score (weighted to latest). */
function blend(prev: number, next: number): number {
  if (!prev) return Math.round(next);
  return Math.round(prev * 0.6 + next * 0.4);
}

export async function recordAnalysis(
  userId: string,
  scores: { confidenceScore: number; communicationScore: number },
): Promise<ProgressDocument> {
  const doc = await getOrCreateProgress(userId);
  doc.confidenceScore = blend(doc.confidenceScore, scores.confidenceScore);
  doc.communicationScore = blend(doc.communicationScore, scores.communicationScore);
  doc.totalAnalyses += 1;
  doc.xp += XP_PER_ANALYSIS;
  bumpHistory(doc, dayKey(), 0, XP_PER_ANALYSIS);
  syncBadges(doc);
  await doc.save();
  return doc;
}

/** Build the last 7 calendar days for the weekly chart (oldest -> newest). */
function buildWeek(doc: ProgressDocument): WeeklyPoint[] {
  const byDay = new Map(doc.history.map((h) => [h.day, h]));
  const out: WeeklyPoint[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    const key = dayKey(d);
    const entry = byDay.get(key);
    out.push({ day: key, messages: entry?.messages ?? 0, xp: entry?.xp ?? 0 });
  }
  return out;
}

export function toProgressData(doc: ProgressDocument, plan: Plan): ProgressData {
  const { level, xpIntoLevel, xpForNextLevel } = levelInfo(doc.xp);
  const today = dayKey();
  const used = doc.usageDay === today ? doc.usageMessages : 0;

  return {
    xp: doc.xp,
    level,
    xpIntoLevel,
    xpForNextLevel,
    confidenceScore: doc.confidenceScore,
    communicationScore: doc.communicationScore,
    streakCurrent: doc.streakCurrent,
    streakLongest: doc.streakLongest,
    totalMessages: doc.totalMessages,
    totalSessions: doc.totalSessions,
    totalAnalyses: doc.totalAnalyses,
    badges: normalizeBadgeIds(doc.badges ?? []),
    week: buildWeek(doc),
    usage:
      plan === "pro"
        ? { plan, used: 0, limit: -1, remaining: -1 }
        : {
            plan,
            used,
            limit: FREE_DAILY_MESSAGE_LIMIT,
            remaining: Math.max(0, FREE_DAILY_MESSAGE_LIMIT - used),
          },
  };
}
