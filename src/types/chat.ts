/** Communication modes for the practice partner — how they speak and emote. */
export const CONVERSATION_STYLES = [
  "Friendly",
  "Supportive",
  "Motivational",
  "Playful",
  "Professional",
  "Romantic",
  "DarkHumor",
] as const;

export type ConversationStyle = (typeof CONVERSATION_STYLES)[number];

/** Practice partner character — drives texting style, personality, and emotional tone. */
export type PartnerGender = "girl" | "boy";

/** @deprecated Use ConversationStyle — kept for DB/API migration reads. */
export const PERSONALITIES = CONVERSATION_STYLES;

/** @deprecated Alias for ConversationStyle */
export type Personality = ConversationStyle;

const LEGACY_PERSONALITY_TO_STYLE: Record<string, ConversationStyle> = {
  Friendly: "Friendly",
  Shy: "Supportive",
  Confident: "Professional",
  Playful: "Playful",
  Egoistic: "DarkHumor",
  Possessive: "Romantic",
  Emotional: "Supportive",
  Supportive: "Supportive",
  Motivational: "Motivational",
  Professional: "Professional",
  Romantic: "Romantic",
  DarkHumor: "DarkHumor",
};

export function normalizeConversationStyle(
  raw?: string | null,
): ConversationStyle {
  if (!raw) return "Friendly";
  if ((CONVERSATION_STYLES as readonly string[]).includes(raw)) {
    return raw as ConversationStyle;
  }
  return LEGACY_PERSONALITY_TO_STYLE[raw] ?? "Friendly";
}

export function normalizePartnerGender(
  raw?: string | null,
): PartnerGender {
  return raw === "boy" ? "boy" : "girl";
}

export type ConfidenceLevel = "Low" | "Medium" | "High";
export type CommunicationLevel = "Beginner" | "Intermediate" | "Advanced";

/** How the user usually shows up in social chats — tunes human dynamic modeling. */
export type SocialPresence = "feminine" | "masculine" | "neutral";

export type OnboardingData = {
  name: string;
  age: number;
  /** Who they practice with — Boy or Girl AI character. */
  partnerGender?: PartnerGender;
  /** Optional; inferred from traits/goals when omitted. */
  socialPresence?: SocialPresence;
  traits: string[];
  communicationLevel: CommunicationLevel;
  confidenceLevel: ConfidenceLevel;
  biggestChallenge: string;
  recentSituation: string;
  goal: string;
};

export type MessageRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type SessionSummary = {
  strengths: string[];
  improvements: string[];
  suggestedReply: string;
  emotionalTone: string;
  respectScore: number;
  confidenceScore: number;
  flowScore?: number;
  clarityScore?: number;
  curiosityScore?: number;
  toneScore?: number;
};

/** Live hint shown beneath a user message while practicing. */
export type MessageCoachingHint = {
  messageId: string;
  improved: string;
  tip: string;
};

/** Snapshot coaching card after every few exchanges. */
export type MiniCoachInsight = {
  id: string;
  createdAt: string;
  /** Show snapshot after this many user messages in the thread. */
  afterUserCount: number;
  confidenceScore: number;
  respectScore: number;
  flowScore: number;
  clarityScore: number;
  toneScore: number;
  tips: string[];
};

// --- SaaS / premium / gamification ----------------------------------------

export type Plan = "free" | "pro";

export type Subscription = {
  plan: Plan;
  status: "active" | "canceled" | "none";
  startedAt: string | null;
  renewsAt: string | null;
  /** Demo flag — no real payment was processed. */
  demo: boolean;
};

export type BadgeId =
  | "first_words"
  | "ice_breaker"
  | "streak_3"
  | "streak_7"
  | "analyst"
  | "centurion"
  | "confident_texter"
  | "smooth_talker";

export type WeeklyPoint = {
  day: string; // YYYY-MM-DD
  messages: number;
  xp: number;
};

export type ProgressData = {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  confidenceScore: number;
  communicationScore: number;
  streakCurrent: number;
  streakLongest: number;
  totalMessages: number;
  totalSessions: number;
  totalAnalyses: number;
  badges: BadgeId[];
  week: WeeklyPoint[];
  usage: {
    plan: Plan;
    used: number;
    limit: number; // -1 means unlimited
    remaining: number; // -1 means unlimited
  };
};

export type CoachingPatternTag =
  | "dry_replies"
  | "overthinking"
  | "over_complimenting"
  | "low_curiosity"
  | "short_answers"
  | "intense_tone"
  | "good_flow"
  | "strong_questions";

export type CommunicationMemory = {
  confidenceLevel: string;
  communicationGoal: string;
  preferredCoachingStyle: string;
  focusAreas: string[];
  strengths: string[];
  patterns: Array<{ tag: CoachingPatternTag | string; count: number }>;
  coachingSummary: string;
  totalUserMessages: number;
};

export type ScenarioId =
  | "friendly"
  | "shy"
  | "confidence"
  | "interview"
  | "crush"
  | "networking"
  | "difficult";

export type ChatSessionListItem = {
  id: string;
  title: string;
  scenarioId: ScenarioId;
  /** Stored in DB as `personality` for backward compatibility. */
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  pinned: boolean;
  preview: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
};
