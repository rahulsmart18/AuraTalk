import type { ConversationStyle, PartnerGender, ScenarioId } from "@/types/chat";
import { partnerDisplayName } from "@/lib/partner-voice";

const styleOpeners: Partial<Record<ConversationStyle, string>> = {
  Friendly: "hey! you popped up at the perfect time 😊 what's good?",
  Supportive: "oh hi… 👋 no rush — you can start whenever you feel ready.",
  Motivational: "hey ${name}! small win today: you showed up. what's on your mind?",
  Playful: "well well well 😏 ${name}. entertain me.",
  Professional: "hey ${name}. impress me — what's your opener?",
  Romantic: "hey ${name} 👀 you texted — what's the move?",
  DarkHumor: "hm. ${name}. let's see if this convo survives contact with reality.",
};

const boyStyleOpeners: Partial<Record<ConversationStyle, string>> = {
  Friendly: "hey ${name} — good timing. what's up?",
  Supportive: "hey… no pressure. say whatever's on your mind.",
  Motivational: "${name} — you showed up. that's half the battle. go.",
  Playful: "oh look who it is 😏 ${name}. your move.",
  Professional: "hey ${name}. clear opener — I'll match your energy.",
  Romantic: "hey ${name}… glad you texted, not gonna lie.",
  DarkHumor: "${name}. try not to bore me in the first three messages.",
};

export function sessionWelcomeMessage(
  name: string,
  scenarioId: ScenarioId,
  conversationStyle?: ConversationStyle,
  partnerGender: PartnerGender = "girl",
): string {
  const openers = partnerGender === "boy" ? boyStyleOpeners : styleOpeners;
  if (conversationStyle && openers[conversationStyle]) {
    return openers[conversationStyle]!.replace(/\$\{name\}/g, name);
  }

  const partner = partnerDisplayName(partnerGender);
  const map: Record<ScenarioId, string> = {
    friendly: `hey ${name}! casual vibe with ${partner} — say something natural and I'll match your energy.`,
    shy: `hi ${name}… no rush. a simple hey is totally fine.`,
    confidence: `${name} — say something clear. I'll respond with real confidence.`,
    interview: `hi ${name}. pretend this is a chill interview — your turn to open.`,
    crush: `hey ${name} 👀 texting practice — flirty, funny, or sweet. your move.`,
    networking: `hey ${name} — imagine we just met. how would you start?`,
    difficult: `hi ${name}. calm respectful tone — start wherever you want.`,
  };
  return map[scenarioId] ?? map.friendly;
}
