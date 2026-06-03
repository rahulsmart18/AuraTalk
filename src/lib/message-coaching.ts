import type { MessageCoachingHint } from "@/types/chat";

/**
 * Instant, client-side coaching hints (no API latency).
 * Shown beneath user messages so users learn while chatting.
 */
export function getMessageCoaching(
  messageId: string,
  text: string,
  options?: { skipGrammarTips?: boolean },
): MessageCoachingHint | null {
  const t = text.trim();
  if (t.length < 4) return null;

  if (/^wow\s+what\s+a\s+nice/i.test(t) || /^what\s+a\s+nice/i.test(t)) {
    return {
      messageId,
      improved: "Nice name 😄 I think I've heard it before — what's the story behind it?",
      tip: "Warmth + curiosity beats generic compliments.",
    };
  }

  if (/^(hi|hey|hello|hii+)\s*!*$/i.test(t)) {
    return {
      messageId,
      improved: "Hey! How's your day going so far?",
      tip: "Give them something easy to reply to.",
    };
  }

  if (t.length > 140) {
    const short = t.slice(0, 90).replace(/\s+\S*$/, "") + "…";
    return {
      messageId,
      improved: short,
      tip: "Shorter replies often feel calmer and more confident.",
    };
  }

  if (
    !/[?.]/.test(t) &&
    t.split(/\s+/).length >= 10 &&
    !/\b(tamil|sollu|enna|flirt|da\b|nee|ilu)\b/i.test(t)
  ) {
    return {
      messageId,
      improved: `${t.replace(/\s+$/, "")} — what do you think?`,
      tip: "A small question keeps the conversation flowing.",
    };
  }

  if ((t.match(/!/g) || []).length >= 3) {
    return {
      messageId,
      improved: t.replace(/!{2,}/g, ".").replace(/!$/g, "."),
      tip: "Too many exclamation marks can feel intense early on.",
    };
  }

  if (
    /\b(beautiful|gorgeous|perfect|amazing)\b/i.test(t) &&
    t.split(/\s+/).length < 14
  ) {
    return {
      messageId,
      improved: "You seem really interesting — what do you like doing for fun?",
      tip: "Build rapport before heavy compliments.",
    };
  }

  if (/^you\s+(are|r)\s+so/i.test(t)) {
    return {
      messageId,
      improved: "I like your vibe — what's been the best part of your week?",
      tip: "Show curiosity instead of only praising.",
    };
  }

  if (
    !options?.skipGrammarTips &&
    t === t.toLowerCase() &&
    t.length > 20 &&
    !t.includes("?")
  ) {
    return {
      messageId,
      improved: t.charAt(0).toUpperCase() + t.slice(1) + (t.endsWith(".") ? "" : "."),
      tip: "Optional: adding a capital letter can sound a bit more assured — only if you want to.",
    };
  }

  return null;
}
