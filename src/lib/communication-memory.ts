import { connectToDatabase } from "@/lib/db/connect";
import { CommunicationMemory } from "@/lib/db/models";
import type { CoachingPatternTag, CommunicationMemory as MemoryDTO, OnboardingData } from "@/types/chat";
import {
  isTanglishPracticeThread,
  textingStyleMemoryLine,
} from "@/lib/texting-style-engine";

const ROMANIZED_SKIP_DRY =
  /\b(enna|sollu|da\b|nee|seri|ayyo|tamil|flirt|panna|sonna|ilu|hy\b)\b/i;

const PATTERN_TAGS: CoachingPatternTag[] = [
  "dry_replies",
  "overthinking",
  "over_complimenting",
  "low_curiosity",
  "short_answers",
  "intense_tone",
  "good_flow",
  "strong_questions",
];

function detectPatterns(text: string, recentUserTexts: string[]): CoachingPatternTag[] {
  const t = text.trim();
  const words = t.split(/\s+/).filter(Boolean);
  const tags: CoachingPatternTag[] = [];

  if (words.length <= 4 && !/[?]/.test(t)) tags.push("short_answers");
  if (
    words.length <= 6 &&
    !/[?]/.test(t) &&
    !/\b(haha|lol|nice|cool|ok|yeah)\b/i.test(t) &&
    !ROMANIZED_SKIP_DRY.test(t)
  ) {
    tags.push("dry_replies");
  }
  if (words.length >= 28) tags.push("overthinking");
  if (/\b(beautiful|gorgeous|perfect|amazing|stunning)\b/i.test(t) && words.length < 16) {
    tags.push("over_complimenting");
  }
  if (words.length >= 8 && !/[?]/.test(t)) tags.push("low_curiosity");
  if ((t.match(/!/g) || []).length >= 3) tags.push("intense_tone");
  if (/\?\s*$/.test(t) && words.length >= 6 && words.length <= 22) tags.push("strong_questions");
  if (/\?\s*$/.test(t) && recentUserTexts.filter((m) => /\?/.test(m)).length >= 2) {
    tags.push("good_flow");
  }

  return tags;
}

function coachingStyleFromOnboarding(onboarding: OnboardingData): string {
  if (onboarding.confidenceLevel === "Low" || onboarding.traits.some((t) => /shy|nervous|anxious/i.test(t))) {
    return "gentle";
  }
  if (onboarding.confidenceLevel === "High") return "direct";
  return "balanced";
}

function focusFromOnboarding(onboarding: OnboardingData): string[] {
  const areas: string[] = [];
  const challenge = onboarding.biggestChallenge.toLowerCase();
  if (/awkward|dry|short|reply|text/i.test(challenge)) areas.push("conversation flow");
  if (/confiden|nervous|shy|anxious/i.test(challenge)) areas.push("confidence");
  if (/compliment|flirt|overthink/i.test(challenge)) areas.push("balanced warmth");
  if (/small talk|network|intro/i.test(challenge)) areas.push("curiosity");
  if (areas.length === 0) areas.push("natural pacing");
  return areas.slice(0, 4);
}

function buildSummary(input: {
  confidenceLevel: string;
  communicationGoal: string;
  preferredCoachingStyle: string;
  focusAreas: string[];
  strengths: string[];
  patterns: Array<{ tag: string; count: number }>;
  extra?: string;
}): string {
  const topPatterns = [...input.patterns]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((p) => p.tag.replace(/_/g, " "));

  const parts = [
    `Confidence: ${input.confidenceLevel}. Goal: ${input.communicationGoal || "improve communication"}.`,
    `Coaching style: ${input.preferredCoachingStyle}.`,
    input.focusAreas.length ? `Focus: ${input.focusAreas.join(", ")}.` : "",
    input.strengths.length ? `Strengths: ${input.strengths.join(", ")}.` : "",
    topPatterns.length ? `Watch patterns: ${topPatterns.join(", ")}.` : "",
    input.extra ?? "",
  ].filter(Boolean);

  return parts.join(" ");
}

function toDTO(doc: {
  confidenceLevel?: string;
  communicationGoal?: string;
  preferredCoachingStyle?: string;
  focusAreas?: string[];
  strengths?: string[];
  patterns?: Array<{ tag: string; count: number }>;
  coachingSummary?: string;
  totalUserMessages?: number;
}): MemoryDTO {
  return {
    confidenceLevel: doc.confidenceLevel ?? "Low",
    communicationGoal: doc.communicationGoal ?? "",
    preferredCoachingStyle: doc.preferredCoachingStyle ?? "gentle",
    focusAreas: doc.focusAreas ?? [],
    strengths: doc.strengths ?? [],
    patterns: (doc.patterns ?? []).map((p) => ({ tag: p.tag, count: p.count })),
    coachingSummary: doc.coachingSummary ?? "",
    totalUserMessages: doc.totalUserMessages ?? 0,
  };
}

export async function getCommunicationMemory(userId: string): Promise<MemoryDTO | null> {
  await connectToDatabase();
  const doc = await CommunicationMemory.findOne({ userId }).lean();
  if (!doc) return null;
  return toDTO(doc);
}

export async function ensureCommunicationMemory(
  userId: string,
  onboarding: OnboardingData,
): Promise<MemoryDTO> {
  await connectToDatabase();
  let doc = await CommunicationMemory.findOne({ userId });
  if (!doc) {
    doc = await CommunicationMemory.create({
      userId,
      confidenceLevel: onboarding.confidenceLevel,
      communicationGoal: onboarding.goal,
      preferredCoachingStyle: coachingStyleFromOnboarding(onboarding),
      focusAreas: focusFromOnboarding(onboarding),
      strengths: [],
      patterns: [],
      coachingSummary: "",
      totalUserMessages: 0,
    });
  }
  return toDTO(doc);
}

export async function recordMessageInMemory(
  userId: string,
  onboarding: OnboardingData,
  messageText: string,
  recentUserTexts: string[],
): Promise<MemoryDTO> {
  await connectToDatabase();
  const base = await ensureCommunicationMemory(userId, onboarding);
  const detected = detectPatterns(messageText, recentUserTexts);

  const patternMap = new Map<string, number>();
  for (const p of base.patterns) patternMap.set(p.tag, p.count);
  for (const tag of detected) {
    if (PATTERN_TAGS.includes(tag)) {
      patternMap.set(tag, (patternMap.get(tag) ?? 0) + 1);
    }
  }

  const strengths = [...base.strengths];
  if (detected.includes("strong_questions") && !strengths.includes("asks good questions")) {
    strengths.push("asks good questions");
  }
  if (detected.includes("good_flow") && !strengths.includes("keeps flow going")) {
    strengths.push("keeps flow going");
  }

  const patterns = [...patternMap.entries()].map(([tag, count]) => ({ tag, count }));
  const styleLine = textingStyleMemoryLine(messageText, recentUserTexts);
  const coachingSummary = buildSummary({
    confidenceLevel: onboarding.confidenceLevel,
    communicationGoal: onboarding.goal,
    preferredCoachingStyle: base.preferredCoachingStyle,
    focusAreas: base.focusAreas,
    strengths: strengths.slice(-6),
    patterns,
    extra: styleLine,
  });

  const updated = await CommunicationMemory.findOneAndUpdate(
    { userId },
    {
      confidenceLevel: onboarding.confidenceLevel,
      communicationGoal: onboarding.goal,
      preferredCoachingStyle: coachingStyleFromOnboarding(onboarding),
      focusAreas: focusFromOnboarding(onboarding),
      strengths: strengths.slice(-8),
      patterns,
      coachingSummary,
      $inc: { totalUserMessages: 1 },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();

  return toDTO(updated ?? {});
}

export function memoryCoachingFocus(
  memory: MemoryDTO | null,
  recentUserTexts: string[] = [],
  latestUserMessage = "",
): string {
  if (isTanglishPracticeThread(recentUserTexts, latestUserMessage)) {
    return "";
  }
  if (!memory) return "";
  const top = [...memory.patterns].sort((a, b) => b.count - a.count)[0]?.tag;
  const map: Record<string, string> = {
    dry_replies: "User often gives dry replies — nudge curiosity and follow-up questions.",
    overthinking: "User overthinks — encourage short, natural replies.",
    over_complimenting: "User over-compliments — suggest curiosity before praise.",
    low_curiosity: "User skips questions — gently model reciprocal curiosity.",
    short_answers: "User gives very short answers — keep scenarios low-pressure with easy prompts.",
    intense_tone: "User can sound intense — coach calm, relaxed pacing.",
    good_flow: "User is improving flow — gradually increase realism.",
    strong_questions: "User asks good questions — acknowledge growth subtly.",
  };
  return top ? (map[top] ?? "") : memory.coachingSummary;
}
