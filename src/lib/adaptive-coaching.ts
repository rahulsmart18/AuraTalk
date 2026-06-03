import { getMessageCoaching } from "@/lib/message-coaching";
import {
  detectTextingStyle,
  getStyleAwareCoachingHint,
  isTanglishPracticeThread,
  shouldShowLiveCoachingHint,
} from "@/lib/texting-style-engine";
import type {
  CommunicationMemory,
  MessageCoachingHint,
  OnboardingData,
} from "@/types/chat";

type AdaptiveContext = {
  onboarding: OnboardingData | null;
  memory: CommunicationMemory | null;
  recentUserTexts: string[];
};

function patternTip(
  memory: CommunicationMemory | null,
  text: string,
  messageId: string,
  recentUserTexts: string[] = [],
): MessageCoachingHint | null {
  if (isTanglishPracticeThread(recentUserTexts, text)) return null;
  if (!memory?.patterns.length) return null;
  const top = [...memory.patterns].sort((a, b) => b.count - a.count)[0]?.tag;
  const words = text.trim().split(/\s+/).length;

  if (top === "dry_replies" && words <= 6 && !/[?]/.test(text)) {
    return {
      messageId,
      improved: `${text.replace(/\s+$/, "")} — what about you?`,
      tip: "Try asking something back to keep the conversation flowing.",
    };
  }
  if (top === "overthinking" && words > 24) {
    return {
      messageId,
      improved: text.slice(0, 100).replace(/\s+\S*$/, "") + "…",
      tip: "Short and natural works better here.",
    };
  }
  if (top === "over_complimenting" && /\b(nice|beautiful|amazing|perfect)\b/i.test(text)) {
    return {
      messageId,
      improved: "You seem fun to talk to — what's been keeping you busy lately?",
      tip: "Slow down — try curiosity before compliments.",
    };
  }
  if (top === "low_curiosity" && words >= 10 && !/[?]/.test(text)) {
    return {
      messageId,
      improved: `${text.replace(/\s+$/, "")} What do you think?`,
      tip: "A small question shows interest without pressure.",
    };
  }
  if (top === "short_answers" && words <= 3) {
    return {
      messageId,
      improved: "Pretty good — how's your week going so far?",
      tip: "Add one extra detail so they have more to respond to.",
    };
  }

  return null;
}

function onboardingTip(
  onboarding: OnboardingData | null,
  text: string,
  messageId: string,
): MessageCoachingHint | null {
  if (!onboarding) return null;
  const nervous =
    onboarding.confidenceLevel === "Low" ||
    onboarding.traits.some((t) => /nervous|shy|anxious|overthink/i.test(t));

  if (nervous && text.length > 120) {
    return {
      messageId,
      improved: text.slice(0, 90).replace(/\s+\S*$/, "") + "…",
      tip: "You're doing fine — shorter replies feel calmer and more confident.",
    };
  }
  return null;
}

/** Rule-based coaching enriched with onboarding + long-term memory. */
export function getAdaptiveMessageCoaching(
  messageId: string,
  text: string,
  ctx: AdaptiveContext,
  userMessageIndex = 0,
): MessageCoachingHint | null {
  if (isTanglishPracticeThread(ctx.recentUserTexts, text)) {
    return null;
  }

  if (!shouldShowLiveCoachingHint(userMessageIndex, text, ctx.recentUserTexts)) {
    return null;
  }

  const style = detectTextingStyle(text, ctx.recentUserTexts);
  const styleHint = getStyleAwareCoachingHint(
    messageId,
    text,
    ctx.recentUserTexts,
  );
  if (styleHint) return styleHint;

  const skipGrammarTips =
    style.formality === "low" ||
    style.tags.includes("casual_texting") ||
    style.tags.includes("slang_heavy") ||
    style.tags.includes("romanized_regional") ||
    style.tags.includes("simple_english");

  const base = getMessageCoaching(messageId, text, { skipGrammarTips });
  if (base) return base;

  const memoryHint = patternTip(ctx.memory, text, messageId, ctx.recentUserTexts);
  if (memoryHint) return memoryHint;

  return onboardingTip(ctx.onboarding, text, messageId);
}
