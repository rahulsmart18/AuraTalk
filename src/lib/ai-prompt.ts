import type { ConversationStyle, OnboardingData, PartnerGender } from "@/types/chat";
import { buildConversationAlgorithmContext } from "@/lib/conversation-algorithm";
import { buildPartnerSystemVoice } from "@/lib/personality-prompts";
import {
  buildTextingStylePrompt,
  buildThreadContinuityPrompt,
  detectTextingStyle,
  recentUserTextsFromHistory,
} from "@/lib/texting-style-engine";

type HistoryMessage = { role: string; content: string };

/** Shorter rules — full list was diluting instruction-following in long system prompts. */
export const COMPACT_REALISM_RULES = `
Texting rules:
- 1–2 short lines max; never paragraphs, bullets, or lists.
- Lead with reaction (laugh, tease, shock) — not an interview question.
- Questions are rare (≤1 per 3–4 replies); never back-to-back.
- Stay in character as the practice partner; never coach or correct grammar.
- Mirror the user's texting style when ADAPTIVE rules apply.
`;

function personalizationRules(onboarding: OnboardingData): string {
  const shy =
    onboarding.confidenceLevel === "Low" ||
    onboarding.traits.some((t) => /shy|nervous|anxious/i.test(t));
  const overthink = onboarding.traits.some((t) => /overthink/i.test(t));
  const lines: string[] = [];
  if (shy) lines.push("User is shy: gentler, low pressure.");
  if (overthink) lines.push("User overthinks: keep exchanges short.");
  if (onboarding.confidenceLevel === "High") {
    lines.push("User confident: realistic challenge, not easy mode.");
  }
  return lines.length ? `Personalization: ${lines.join(" ")}` : "";
}

export function buildChatSystemPrompt(params: {
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  history: HistoryMessage[];
  latestUserMessage: string;
  scenarioHint?: string;
  memorySummary?: string;
  coachingFocus?: string;
  tanglishThread: boolean;
}): string {
  const {
    onboarding,
    conversationStyle,
    partnerGender,
    history,
    latestUserMessage,
    scenarioHint,
    memorySummary,
    coachingFocus,
    tanglishThread,
  } = params;

  const recentUserTexts = recentUserTextsFromHistory(history);
  const analysis = detectTextingStyle(latestUserMessage, recentUserTexts);
  const needsStyleBlock =
    tanglishThread ||
    analysis.primary !== "standard_english" ||
    analysis.formality === "low" ||
    analysis.vibe !== "standard";

  const algorithmContext = buildConversationAlgorithmContext({
    onboarding,
    conversationStyle,
    partnerGender,
    history,
    latestUserMessage,
  });

  const sections: string[] = [
    buildPartnerSystemVoice(conversationStyle, partnerGender),
    scenarioHint ? `Scenario: ${scenarioHint}` : "",
    algorithmContext,
  ];

  if (history.length > 0) {
    sections.push(buildThreadContinuityPrompt(latestUserMessage, history));
  }

  if (needsStyleBlock) {
    sections.push(
      buildTextingStylePrompt(latestUserMessage, recentUserTexts, history),
    );
  }

  if (memorySummary && !tanglishThread) {
    sections.push(`Memory: ${memorySummary}`);
  }
  if (coachingFocus && !tanglishThread) {
    sections.push(`Hidden focus (never mention): ${coachingFocus}`);
  }

  const personal = personalizationRules(onboarding);
  if (personal) sections.push(personal);

  sections.push(
    `Partner is texting with ${onboarding.name} (${onboarding.age}). Goal: ${onboarding.goal || "better conversation"}.`,
    COMPACT_REALISM_RULES,
  );

  return sections.filter(Boolean).join("\n\n").trim();
}
