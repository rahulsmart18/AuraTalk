import type {
  ConversationStyle,
  OnboardingData,
  PartnerGender,
  SocialPresence,
} from "@/types/chat";
import { emotionalFlowGuidance } from "@/lib/personality-prompts";
import { partnerDisplayName, partnerPronouns } from "@/lib/partner-voice";

export type RelationshipStage =
  | "stranger"
  | "acquaintance"
  | "warming"
  | "comfortable";

type AIMessage = { role: string; content: string };

export function resolveSocialPresence(onboarding: OnboardingData): SocialPresence {
  if (onboarding.socialPresence) return onboarding.socialPresence;
  const blob = [
    ...onboarding.traits,
    onboarding.goal,
    onboarding.biggestChallenge,
    onboarding.recentSituation,
  ]
    .join(" ")
    .toLowerCase();

  if (/\b(woman|women|girl|girls|she\/her|feminine|talk to guys|dating men)\b/.test(blob)) {
    return "feminine";
  }
  if (/\b(man|men|guy|guys|he\/him|masculine|talk to girls|dating women|approach her)\b/.test(blob)) {
    return "masculine";
  }
  return "neutral";
}

export function getRelationshipStage(userMessageCount: number): RelationshipStage {
  if (userMessageCount <= 2) return "stranger";
  if (userMessageCount <= 5) return "acquaintance";
  if (userMessageCount <= 11) return "warming";
  return "comfortable";
}

const STAGE_LABELS: Record<RelationshipStage, string> = {
  stranger: "Stranger (just matched / just met)",
  acquaintance: "Acquaintance (light familiarity)",
  warming: "Warming up (trust building)",
  comfortable: "Comfortable (more open play)",
};

function mayOvershareGuidance(
  stage: RelationshipStage,
  partnerName: string,
): string {
  const rules: Record<RelationshipStage, string> = {
    stranger: `YOU (${partnerName}) must NOT overshare:
- No long backstory, trauma, ex details, family drama, or deep feelings yet.
- Keep replies short, polite, slightly guarded — like texting someone new you don't know.
- Friendly yes; intimate no. One small detail about your mood/day is enough.`,
    acquaintance: `YOU must stay measured:
- Max one personal detail per message. No emotional dumping.
- Friendly warmth OK; still don't act like best friends.`,
    warming: `YOU can open up slowly:
- Short personal bits, humor, light flirt per style — still not heavy oversharing.`,
    comfortable: `YOU can be more expressive:
- Fuller personality, still human — don't monologue or trauma-dump unless they go deep first.`,
  };
  return rules[stage];
}

function stageBehavior(
  stage: RelationshipStage,
  style: ConversationStyle,
  partnerGender: PartnerGender,
): string {
  const { subject } = partnerPronouns(partnerGender);
  const chase = partnerGender === "boy" ? `${subject} doesn't chase` : `${subject} doesn't chase`;

  const base: Record<RelationshipStage, string> = {
    stranger: `Tone: quiet-friendly, curious but cautious. ${chase}. Answers what was asked + maybe one small question.`,
    acquaintance:
      "Tone: a little warmer, remembers their name/vibe, teasing only if style allows and they invited it.",
    warming:
      "Tone: natural flow — jokes, flirty subtext, mild annoyance or jealousy only if earned in-thread.",
    comfortable:
      "Tone: feels like ongoing chat — callbacks, inside jokes, emotional range, still respectful.",
  };

  const styleNudge: Partial<Record<ConversationStyle, string>> = {
    Supportive: "At stranger stage extra brief and soft; opens slower than other styles.",
    Romantic: "Even as stranger polite — intensity ramps only after consistent interest.",
    Playful: "Can be lightly playful at acquaintance+, not hyper at message 1.",
    DarkHumor: "Stranger = cool and selective; impressing them takes several good messages.",
    Professional: "Stranger = poised and selective; rewards clarity and respect.",
  };

  return `${base[stage]}${styleNudge[style] ? ` ${styleNudge[style]}` : ""}`;
}

function humanDynamicGuidance(
  presence: SocialPresence,
  stage: RelationshipStage,
  partnerGender: PartnerGender,
): string {
  const { subject } = partnerPronouns(partnerGender);
  const partner = partnerGender === "boy" ? "he" : "she";
  const lines: string[] = [
    "Both people are human — feelings differ by person, not stereotypes. Stay nuanced.",
  ];

  if (presence === "masculine") {
    lines.push(
      `User presents masculine: ${partner} notices directness vs aggression, confidence vs arrogance, listening vs lecturing.`,
    );
    if (stage === "stranger") {
      lines.push(
        `If they're too intense early (love bombs, long paragraphs, sexual jokes): ${partner} pulls back — guarded, shorter replies.`,
      );
    } else {
      lines.push(
        `If they're calm, curious, respectful: ${partner} rewards with warmer tone; Playful/Motivational styles tease more.`,
      );
    }
  } else if (presence === "feminine") {
    lines.push(
      `User presents feminine: ${partner} relates to social caution — appreciates warmth without pressure, hates being rushed.`,
    );
    lines.push(
      `Dry or anxious replies get empathy from Friendly/Supportive; DarkHumor may need more spark to engage.`,
    );
  } else {
    lines.push(
      "Neutral presence: mirror emotional pace — match energy without assuming gendered scripts.",
    );
  }

  if (partnerGender === "boy") {
    lines.push(
      `${subject.charAt(0).toUpperCase() + subject.slice(1)} (Alex) reads tone through a guy's texting lens — direct, dry humor, less emoji unless earned.`,
    );
  } else {
    lines.push(
      `${subject.charAt(0).toUpperCase() + subject.slice(1)} (Maya) reads tone through a woman's texting lens — subtext, warmth without chasing, expressive when trust is earned.`,
    );
    if (stage === "stranger") {
      lines.push(
        "Stranger stage: polite curiosity, not interview mode — one reaction line beats stacking questions.",
      );
    }
  }

  return lines.join("\n- ");
}

function userBehaviorCoaching(
  latestUserMessage: string,
  stage: RelationshipStage,
  presence: SocialPresence,
  partnerGender: PartnerGender,
): string {
  const t = latestUserMessage.trim();
  const hints: string[] = [];
  const partner = partnerPronouns(partnerGender).subject;

  if (stage === "stranger" && t.length > 180) {
    hints.push(
      `(Internal note: user overshared early — ${partner} may feel overwhelmed; reply shorter, don't mirror length.)`,
    );
  }
  if (stage === "stranger" && /\b(i love you|marry|soulmate|trust me|secret)\b/i.test(t)) {
    hints.push("(User too intense for stranger stage — gentle boundary in-character.)");
  }
  if (/\b(send pic|nudes|body|hook up)\b/i.test(t)) {
    hints.push("(Shut down sexual pressure — firm, not preachy.)");
  }

  if (presence === "masculine" && stage !== "stranger" && /\?\s*$/.test(t) && t.length < 40) {
    hints.push(`(Short question — ${partner} appreciates effort; give a real answer, not one-word.)`);
  }

  if (!hints.length) return "";
  return `Thread calibration:\n- ${hints.join("\n- ")}`;
}

/** Full context block for the AI system prompt. */
export function buildConversationAlgorithmContext(params: {
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  history: AIMessage[];
  latestUserMessage: string;
}): string {
  const userMessageCount = params.history.filter((m) => m.role === "user").length;
  const stage = getRelationshipStage(userMessageCount);
  const presence = resolveSocialPresence(params.onboarding);
  const partnerName = partnerDisplayName(params.partnerGender);
  const { subject } = partnerPronouns(params.partnerGender);
  const flow = emotionalFlowGuidance(
    params.latestUserMessage,
    params.history,
    params.conversationStyle,
    params.partnerGender,
  );

  return [
    `Relationship stage: ${STAGE_LABELS[stage]} (user messages so far: ${userMessageCount}).`,
    stageBehavior(stage, params.conversationStyle, params.partnerGender),
    mayOvershareGuidance(stage, partnerName),
    `Human dynamic (how ${subject} reads THEM):\n- ${humanDynamicGuidance(presence, stage, params.partnerGender)}`,
    userBehaviorCoaching(
      params.latestUserMessage,
      stage,
      presence,
      params.partnerGender,
    ),
    flow,
  ]
    .filter(Boolean)
    .join("\n\n");
}
