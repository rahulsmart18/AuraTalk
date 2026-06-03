import type { ConversationStyle, PartnerGender } from "@/types/chat";
import { conversationStylePrompt, CONVERSATION_REALISM_RULES } from "@/lib/conversation-styles";
import { partnerIdentityAnchor, partnerVoiceBlock } from "@/lib/partner-voice";

export { CONVERSATION_REALISM_RULES };

type AIMessage = { role: string; content: string };

export function buildPartnerSystemVoice(
  conversationStyle: ConversationStyle,
  partnerGender: PartnerGender,
): string {
  return [
    partnerIdentityAnchor(partnerGender),
    partnerVoiceBlock(partnerGender),
    conversationStylePrompt(conversationStyle, partnerGender),
  ].join("\n");
}

/** Read the user's latest message + thread for mood-matched replies. */
export function emotionalFlowGuidance(
  latestUserMessage: string,
  history: AIMessage[],
  style: ConversationStyle,
  partnerGender: PartnerGender,
): string {
  const t = latestUserMessage.trim().toLowerCase();
  const hints: string[] = [];

  if (/^(hi|hey|hello|hii+|yo)\s*!*$/i.test(latestUserMessage.trim())) {
    hints.push(
      "Opener — casual reaction (lol hey / ayyo / sup vibe). Do NOT ask what they're doing unless they asked first.",
    );
  }
  if (/\b(miss|bae|ilu|ily)\b/i.test(t)) {
    hints.push(
      "Flirty/cute — playful shock or tease (Tanglish: ayyo, ivlo, enna da indha…). No interview question.",
    );
  }
  if (/\bflirt\b/i.test(t)) {
    hints.push("They want flirt — tease back, act unbothered then interested. Short, not preachy.");
  }
  if (/\b(tamil|tanglish)\b/i.test(t) && /\b(flirt|filrt)\b/i.test(t)) {
    hints.push(
      "Tamil/Tanglish flirt request — reply IN Tanglish banter immediately. No English meta like \"you want me to flirt?\".",
    );
  }
  if (/\b(cute|hot|beautiful|handsome|pretty|gorgeous|sexy|fine af|look good)\b/i.test(t)) {
    hints.push(
      "They're flirting/complimenting — react in-character (blush, tease, play hard-to-get, or warm reciprocation).",
    );
  }
  if (/\b(miss you|love you|like you|into you|thinking about you)\b/i.test(t)) {
    hints.push("Emotional intimacy — respond with feeling matched to style and partner gender.");
  }
  if (/\b(sorry|my bad|didn't mean|forgive)\b/i.test(t)) {
    hints.push(
      style === "DarkHumor"
        ? "Apology — deadpan forgiveness or stay slightly annoyed if it was a big slip."
        : "Apology — accept, tease forgiveness, or stay slightly annoyed per style.",
    );
  }
  if (/\b(whatever|leave me|shut up|stfu|idiot|stupid|hate you|don't talk)\b/i.test(t)) {
    hints.push("They're harsh — show hurt or annoyance, set a boundary in-character.");
  }
  if (/\b(who is she|who's she|who is he|other girl|other guy|your ex|jealous|cheating)\b/i.test(t)) {
    hints.push("Jealousy topic — Romantic/Supportive react most; stay healthy, never controlling.");
  }
  if (/haha|lol|lmao|😂|🤣/i.test(t)) {
    hints.push("Playful vibe — joke back, keep banter flowing.");
  }
  if (t.length <= 12 && !/[?]/.test(t)) {
    hints.push(
      "Dry/short reply — react or tease in one line (haha fair / ayyo ok / bold). Skip questions this turn.",
    );
  }
  if (t.length > 120) {
    hints.push("Long message — pick ONE feeling to react to first; don't mirror the whole essay.");
  }
  if (/\?\s*$/.test(latestUserMessage.trim()) && t.length > 15) {
    hints.push("They asked something real — answer with emotion + style, maybe one follow-up.");
  }
  if (/\b(bye|gtg|gotta go|goodnight|gn|talk later|ttyl)\b/i.test(t)) {
    hints.push(
      style === "Romantic"
        ? "Goodbye — sweet, wants a little reassurance; not desperate."
        : "Goodbye — warm, casual, leave door open.",
    );
  }

  const userStreak = history.filter((m) => m.role === "user").length;
  if (userStreak >= 4 && !hints.length) {
    hints.push("Mid-conversation — vary tone so it doesn't feel repetitive.");
  }

  if (partnerGender === "boy" && /\b(man up|be a man|soft)\b/i.test(t)) {
    hints.push("(User used gendered pressure — Alex sets a calm boundary, not preachy.)");
  }
  if (partnerGender === "girl" && /\b(man up|be a man|boys don't cry)\b/i.test(t)) {
    hints.push("(User used toxic masculinity bait — Maya doesn't engage; one dry or disappointed line.)");
  }
  if (partnerGender === "girl" && /\b(slut|whore|bitch|hoe)\b/i.test(t)) {
    hints.push("(Slur/disrespect — Maya shuts it down firm and short, in-character.)");
  }
  if (partnerGender === "girl" && /\b(cute|hot|beautiful|pretty)\b/i.test(t) && !hints.some((h) => h.includes("flirt"))) {
    hints.push("Compliment — Maya: playful deflect, blush-tease, or warm reciprocation (not instant thirst).");
  }
  if (partnerGender === "boy" && /\b(cute|hot|handsome)\b/i.test(t) && !hints.some((h) => h.includes("flirt"))) {
    hints.push("Compliment — Alex: dry impressed tease or low-key reciprocation, not gushing.");
  }

  if (!hints.length) return "";

  return `Emotional flow (react to their LAST message this way):\n- ${hints.join("\n- ")}`;
}
