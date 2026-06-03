import type { MessageCoachingHint, PartnerGender } from "@/types/chat";

/** Detected language / texting modes (multi-tag allowed). */
export type LanguageStyle =
  | "standard_english"
  | "simple_english"
  | "mixed_language"
  | "romanized_regional"
  | "casual_texting"
  | "slang_heavy"
  | "formal";

export type ConversationVibe =
  | "tanglish"
  | "playful"
  | "flirty"
  | "shy"
  | "casual"
  | "standard";

export type FormalityLevel = "low" | "mid" | "high";

export type TextingStyleAnalysis = {
  primary: LanguageStyle;
  tags: LanguageStyle[];
  vibe: ConversationVibe;
  formality: FormalityLevel;
  avgWordCount: number;
  usesEmoji: boolean;
  energy: "low" | "mid" | "high";
  label: string;
};

const ROMANIZED_MARKERS =
  /\b(enna|panra|panren|panriya|sollu|sollunga|da|dee|di\b|machan|machaan|nee|neenga|nalla|epdi|eppadi|iruka|iruke|seri|illa|romba|thanglish|pesu|pesuven|ayyo|ayyayo|ivlo|seekiram|indha|kekriya|summa|iru|paatha|paathu|seri seri|panna|sonna|ketka|poriyaa|thoda|mass|poo|loose|ivlo|overaa)\b/i;

/** User asked for Tamil/Tanglish practice (even before full romanized chat). */
const TANGLISH_PRACTICE_INTENT =
  /\b(tamil|tanglish|thanglish|flirt|filrt|panna|sonna|sollu|hy ilu|miss bae)\b/i;

const SIMPLE_ENGLISH_MARKERS =
  /\b(i dont|i don't|cant|can't|english much|not good (at )?english|simple english|my english|bad english|learn english|speak english)\b/i;

const CASUAL_MARKERS =
  /\b(wat|wut|u\b|ur\b|gonna|gotta|wyd|wbu|sup|tho|ngl|idk|tbh|lol|lmao|omg|bruh|bro\b|hy\b|heyy+|yea|yeahh+|kinda|sorta|smth|sth|bc|cuz|cos|pls|plz|tmrw|tn|nvm)\b/i;

const FLIRTY_MARKERS =
  /\b(miss|ilu|ily|love you|bae|flirt|cute|hot|handsome|pretty|kiss|date me|like you|into you)\b/i;

const SHY_MARKERS =
  /\b(sorry|awkward|nervous|idk what to say|dont know what|um+|uh+|maybe|if thats ok)\b/i;

const ROBOTIC_TANGlish_PHRASES = [
  "nee enna panra",
  "what about you",
  "unna paatha",
  "summa iru",
  "ok ok da",
  "ena da",
  "just chilling da",
  "how's your day",
  "tell me more",
  "that's interesting",
];

type AIMessage = { role: string; content: string };

function tokenize(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

function countCasualRatio(words: string[]): number {
  if (!words.length) return 0;
  let casual = 0;
  for (const w of words) {
    const clean = w.toLowerCase().replace(/[^a-z0-9']/g, "");
    if (!clean) continue;
    if (
      CASUAL_MARKERS.test(clean) ||
      clean.length <= 2 ||
      /^(u|ur|ya|ye|ok|k)$/.test(clean)
    ) {
      casual += 1;
    }
  }
  return casual / words.length;
}

function hasFormalSignals(text: string): boolean {
  const t = text.trim();
  if (t.length < 12) return false;
  const words = tokenize(t);
  return (
    /^[A-Z]/.test(t) &&
    /[.?!]$/.test(t) &&
    countCasualRatio(words) < 0.08 &&
    words.length >= 8
  );
}

function detectTags(blob: string, latest: string): LanguageStyle[] {
  const tags = new Set<LanguageStyle>();
  const words = tokenize(blob);
  const casualRatio = countCasualRatio(words);

  if (ROMANIZED_MARKERS.test(blob) || TANGLISH_PRACTICE_INTENT.test(blob)) {
    tags.add("romanized_regional");
    tags.add("mixed_language");
  }
  if (SIMPLE_ENGLISH_MARKERS.test(blob)) tags.add("simple_english");
  if (CASUAL_MARKERS.test(blob) || casualRatio >= 0.2) tags.add("casual_texting");
  if (casualRatio >= 0.35 || /\b(lol|lmao|bruh|ngl|idk|tbh)\b/i.test(blob)) {
    tags.add("slang_heavy");
  }
  if (hasFormalSignals(latest)) tags.add("formal");
  if (tags.size === 0) tags.add("standard_english");
  return [...tags];
}

function pickPrimary(tags: LanguageStyle[]): LanguageStyle {
  const priority: LanguageStyle[] = [
    "romanized_regional",
    "mixed_language",
    "simple_english",
    "slang_heavy",
    "casual_texting",
    "formal",
    "standard_english",
  ];
  for (const p of priority) {
    if (tags.includes(p)) return p;
  }
  return "standard_english";
}

function detectVibe(latest: string, tags: LanguageStyle[]): ConversationVibe {
  const t = latest.toLowerCase();
  if (tags.includes("romanized_regional") || ROMANIZED_MARKERS.test(t)) {
    if (FLIRTY_MARKERS.test(t)) return "flirty";
    if (SHY_MARKERS.test(t)) return "shy";
    if (/haha|lol|lmao|😂|😭|😏/i.test(t)) return "playful";
    return "tanglish";
  }
  if (FLIRTY_MARKERS.test(t)) return "flirty";
  if (SHY_MARKERS.test(t)) return "shy";
  if (/haha|lol|lmao|😂/i.test(t)) return "playful";
  if (tags.includes("casual_texting") || tags.includes("slang_heavy")) return "casual";
  return "standard";
}

function inferFormality(tags: LanguageStyle[], words: string[]): FormalityLevel {
  if (tags.includes("formal")) return "high";
  if (
    tags.includes("casual_texting") ||
    tags.includes("slang_heavy") ||
    tags.includes("romanized_regional")
  ) {
    return "low";
  }
  if (words.length <= 6) return "low";
  return "mid";
}

function inferEnergy(text: string): "low" | "mid" | "high" {
  const emojis = (text.match(/[\u{1F300}-\u{1FAFF}]/gu) ?? []).length;
  const bangs = (text.match(/!/g) ?? []).length;
  if (emojis >= 2 || bangs >= 2) return "high";
  if (emojis >= 1 || bangs >= 1) return "mid";
  return "low";
}

const STYLE_LABELS: Record<LanguageStyle, string> = {
  standard_english: "Standard English",
  simple_english: "Simple English",
  mixed_language: "Mixed language",
  romanized_regional: "Tanglish texting",
  casual_texting: "Casual texting",
  slang_heavy: "Slang-heavy",
  formal: "Formal",
};

export function detectTextingStyle(
  latestUserMessage: string,
  recentUserTexts: string[] = [],
): TextingStyleAnalysis {
  const samples = [...recentUserTexts.slice(-4), latestUserMessage].filter(Boolean);
  const blob = samples.join(" ").toLowerCase();
  const latest = latestUserMessage.trim();
  const words = tokenize(latest);
  const tags = detectTags(blob, latest);
  const primary = pickPrimary(tags);

  return {
    primary,
    tags,
    vibe: detectVibe(latest, tags),
    formality: inferFormality(tags, words),
    avgWordCount:
      samples.reduce((n, s) => n + tokenize(s).length, 0) /
      Math.max(1, samples.length),
    usesEmoji: /[\u{1F300}-\u{1FAFF}]/u.test(latest),
    energy: inferEnergy(latest),
    label: STYLE_LABELS[primary],
  };
}

/** Modern Tanglish — reaction-first, not translated Tamil. */
function naturalTanglishPlaybook(): string[] {
  return [
    "TANGLISH TEXTING (real 2024–2026 phone chat — NOT translated Tamil):",
    "Sound like a friend on WhatsApp/Instagram, not a language tutor or dubbing script.",
    "",
    "BAD (robotic — never write like this):",
    '- "ok ok da, unna paathaachu, romba cute 😊"',
    '- "ena da, summa iru da 😊"',
    '- "ilu da, hy 😊" / "nee enna panra?" every message',
    '- Stacking: da + 😊 + question in every reply',
    "",
    "GOOD (natural — aim for this energy):",
    '- User flirty → "ayyo 😭 ivlo confidence ah?"',
    '- User hyper → "hahaha calm down da 😂" (one "da" max, not required)',
    '- User fast → "ayyayo 😭 ivlo fast ah?"',
    '- User "miss bae" → "enna da indha bae promotion 😭😂"',
    '- User "hy ilu" → "ayyo ivlo seekiram ah 😭"',
    '- User "flirt me" → "seri seri 😏 ivlo direct ah kekriya?"',
    "",
    "Rules:",
    "- React FIRST: shock, tease, laugh, blush, call-out — then maybe one short line.",
    "- Romanized words are sparse seasoning (ayyo, seri, ivlo, enna) — NOT every word Tamil-translated.",
    "- English mix is normal: \"hahaha\", \"calm down\", \"promotion\", \"direct ah\".",
    "- Emoji: 0–1 often, 😭😂😏 > default 😊. Never emoji in every message.",
    "- \"da\" max once per message, often zero. Never \"da 😊\" as a tic.",
    "- Do NOT write textbook Tamil grammar in Roman letters.",
  ];
}

function responseVarietyRules(
  analysis: TextingStyleAnalysis,
  assistantRecent: string[],
): string[] {
  const lines: string[] = [
    "RESPONSE VARIETY (human texting — not interview mode):",
    "Most replies should be: reaction, tease, joke, observation, or vibe — NOT a question.",
    "Ask a question at most 1 in every 3–4 of your messages, and never twice in a row.",
    "Banned lazy endings: \"What about you?\", \"Nee enna panra?\", \"How about you?\", \"wyd?\" as default.",
  ];

  const questionHeavy = assistantRecent.filter((m) => /\?/.test(m)).length;
  if (questionHeavy >= 2) {
    lines.push(
      "CRITICAL: Your last few replies already asked questions — this reply must NOT end with ?. React or tease only.",
    );
  }

  const joined = assistantRecent.join(" ").toLowerCase();
  for (const phrase of ROBOTIC_TANGlish_PHRASES) {
    if (joined.includes(phrase.toLowerCase())) {
      lines.push(`Do NOT repeat or echo: "${phrase}" — you already used that pattern.`);
    }
  }

  const daCount = (joined.match(/\bda\b/g) ?? []).length;
  if (daCount >= 2) {
    lines.push('You overused "da" — skip it this message or use once max, naturally.');
  }

  if (analysis.vibe === "flirty") {
    lines.push(
      "Flirty vibe: playful shock, tease, pretend jealousy, confidence call-out — not interview questions.",
    );
  }
  if (analysis.vibe === "playful") {
    lines.push("Playful: banter, light roast, callbacks — humor over questions.");
  }
  if (analysis.vibe === "shy") {
    lines.push("Shy user: warm, low pressure, short reassurance — don't interrogate.");
  }

  return lines;
}

function vibeReactionHint(vibe: ConversationVibe, latest: string): string {
  const t = latest.toLowerCase();
  if (vibe === "flirty" || FLIRTY_MARKERS.test(t)) {
    return "They’re flirting — react with playful shock/tease (see GOOD examples). No grammar coaching.";
  }
  if (vibe === "tanglish" && /\b(hy|hey|hello)\b/i.test(t) && t.length < 20) {
    return "Short opener — casual reaction back, not \"nee enna panra?\".";
  }
  if (vibe === "playful") return "Match banter energy — joke or tease back.";
  if (vibe === "shy") return "Gentle, safe reply — one soft line, no pressure.";
  return "";
}

function mirrorRules(
  analysis: TextingStyleAnalysis,
  assistantRecent: string[],
): string[] {
  const lines: string[] = [
    "ADAPTIVE TEXTING STYLE:",
    `User: ${analysis.label}, vibe: ${analysis.vibe}, formality: ${analysis.formality}, ~${Math.round(analysis.avgWordCount)} words/msg.`,
    "Match their length and energy. Never correct their grammar in replies.",
  ];

  const isTanglish =
    analysis.primary === "romanized_regional" ||
    analysis.vibe === "tanglish" ||
    analysis.vibe === "flirty" ||
    analysis.tags.includes("mixed_language");

  if (isTanglish) {
    lines.push(...naturalTanglishPlaybook());
    lines.push(...responseVarietyRules(analysis, assistantRecent));
  } else if (analysis.primary === "simple_english") {
    lines.push(
      "Simple English: short, kind, easy words. Reassure if needed — no teacher tone.",
      "Example: \"i dont english much\" → \"no worries 😄 simple-a pesu, I get you\".",
    );
    lines.push(...responseVarietyRules(analysis, assistantRecent));
  } else if (
    analysis.primary === "casual_texting" ||
    analysis.formality === "low"
  ) {
    lines.push(
      "Casual texting: mirror abbreviations (wat, u, lol).",
      "User \"wat doing\" → \"nothing much lol\" or \"just vibing\" — NOT always \"what about you?\".",
    );
    lines.push(...responseVarietyRules(analysis, assistantRecent));
  } else {
    lines.push(
      "Natural texting — contractions OK, not corporate, not robotic.",
      ...responseVarietyRules(analysis, assistantRecent),
    );
  }

  return lines;
}

export function recentUserTextsFromHistory(
  history: AIMessage[],
  limit = 6,
): string[] {
  return history
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .slice(-limit);
}

export function recentAssistantTextsFromHistory(
  history: AIMessage[],
  limit = 5,
): string[] {
  return history
    .filter((m) => m.role === "assistant")
    .map((m) => m.content)
    .slice(-limit);
}

/** Full system-prompt block for AI replies. */
export function buildTextingStylePrompt(
  latestUserMessage: string,
  recentUserTexts: string[] = [],
  history: AIMessage[] = [],
): string {
  const analysis = detectTextingStyle(latestUserMessage, recentUserTexts);
  const assistantRecent = recentAssistantTextsFromHistory(history);
  const vibeHint = vibeReactionHint(analysis.vibe, latestUserMessage);
  const rules = mirrorRules(analysis, assistantRecent);
  if (vibeHint && !rules.some((r) => r.includes(vibeHint.slice(0, 20)))) {
    rules.push(vibeHint);
  }
  return rules.join("\n");
}

export function textingStyleMemoryLine(
  latestUserMessage: string,
  recentUserTexts: string[] = [],
): string {
  const { label, vibe, formality } = detectTextingStyle(
    latestUserMessage,
    recentUserTexts,
  );
  return `User texts: ${label}, ${vibe} vibe (${formality}). Mirror naturally; avoid robotic Tanglish and question spam.`;
}

/** Pick AI temperature — slightly higher for casual/Tanglish variety. */
export function textingStyleTemperature(
  latestUserMessage: string,
  recentUserTexts: string[] = [],
): number {
  const { primary, vibe } = detectTextingStyle(latestUserMessage, recentUserTexts);
  if (
    primary === "romanized_regional" ||
    vibe === "tanglish" ||
    vibe === "playful" ||
    vibe === "flirty"
  ) {
    return 0.94;
  }
  if (primary === "casual_texting" || primary === "slang_heavy") return 0.91;
  return 0.88;
}

/** Live under-message coaching — sparse; Tanglish flow is never interrupted. */
export function getStyleAwareCoachingHint(
  _messageId: string,
  text: string,
  recentUserTexts: string[] = [],
): MessageCoachingHint | null {
  const analysis = detectTextingStyle(text, recentUserTexts);

  if (
    analysis.primary === "romanized_regional" ||
    analysis.vibe === "tanglish" ||
    analysis.vibe === "flirty" ||
    analysis.vibe === "playful"
  ) {
    return null;
  }

  if (SIMPLE_ENGLISH_MARKERS.test(text) && recentUserTexts.length >= 8) {
    return {
      messageId: _messageId,
      improved: text,
      tip: "You're good — keep it simple. I'll match your pace.",
    };
  }

  return null;
}

/** True when the thread is Tanglish / flirt banter — no live under-message coaching. */
export function isTanglishPracticeThread(
  recentUserTexts: string[] = [],
  latestUserMessage = "",
): boolean {
  const all = [...recentUserTexts, latestUserMessage].filter(Boolean);
  if (!all.length) return false;

  const blob = all.join(" ");
  if (TANGLISH_PRACTICE_INTENT.test(blob) && all.length >= 1) return true;

  const romanizedCount = all.filter(
    (m) => ROMANIZED_MARKERS.test(m) || FLIRTY_MARKERS.test(m),
  ).length;
  if (romanizedCount >= 2) return true;

  const analysis = detectTextingStyle(latestUserMessage, recentUserTexts);
  return (
    analysis.primary === "romanized_regional" ||
    analysis.vibe === "tanglish" ||
    analysis.vibe === "flirty" ||
    analysis.vibe === "playful"
  );
}

/** Whether to show a live hint under this message (conversation-first policy). */
export function shouldShowLiveCoachingHint(
  userMessageIndex: number,
  text: string,
  recentUserTexts: string[] = [],
): boolean {
  if (isTanglishPracticeThread(recentUserTexts, text)) return false;
  if (userMessageIndex < 8) return false;

  const analysis = detectTextingStyle(text, recentUserTexts);
  if (
    analysis.primary === "romanized_regional" ||
    analysis.vibe === "tanglish" ||
    analysis.vibe === "flirty"
  ) {
    return false;
  }

  const words = tokenize(text);
  if (words.length >= 35) return true;
  if (userMessageIndex > 0 && userMessageIndex % 12 === 0) return true;
  return false;
}

const ROBOTIC_REPLY_PATTERNS: RegExp[] = [
  /ok ok da[^.!?]*romba cute/i,
  /ena da,?\s*summa iru da/i,
  /ilu da,?\s*hy/i,
  /nee enna ketka poriyaa/i,
  /nee enna panra\s*da?\s*\??/i,
  /da,?\s*ippo enna/i,
  /unna paathaachu/i,
  /enna da 😊 you want me to flirt/i,
  /you want me to flirt in tamil/i,
];

function looksRoboticTanglish(reply: string): boolean {
  if (ROBOTIC_REPLY_PATTERNS.some((p) => p.test(reply))) return true;
  const smileys = (reply.match(/😊/g) ?? []).length;
  const das = (reply.match(/\bda\b/gi) ?? []).length;
  if (smileys >= 2) return true;
  if (das >= 2 && reply.length < 80) return true;
  return false;
}

function englishVibeFallback(
  latestUserMessage: string,
  analysis: TextingStyleAnalysis,
  partnerGender: PartnerGender,
): string {
  const t = latestUserMessage.trim().toLowerCase();
  const isBoy = partnerGender === "boy";

  if (/\b(hi|hey|hello|yo)\s*!*$/i.test(latestUserMessage.trim())) {
    return isBoy ? "lol hey" : "haha hey 👋";
  }
  if (analysis.vibe === "flirty" || FLIRTY_MARKERS.test(t)) {
    return isBoy ? "lol bold 😏" : "wait why would you say that 😭";
  }
  if (analysis.vibe === "playful" || /haha|lol|😂/i.test(t)) {
    return isBoy ? "haha fair 😂" : "haha okay fair 😂";
  }
  if (/\?\s*$/.test(latestUserMessage.trim()) && t.length > 12) {
    return isBoy ? "fair question — give me a sec" : "hmm okay — real talk";
  }
  return isBoy ? "lol okay" : "haha okay";
}

function fallbackPartnerReply(
  latestUserMessage: string,
  analysis: TextingStyleAnalysis,
  partnerGender: PartnerGender = "girl",
): string {
  const t = latestUserMessage.trim().toLowerCase();

  if (/\b(tamil|tanglish)\b/i.test(t) && /\b(flirt|filrt)\b/i.test(t)) {
    return "ayyo 😭 ivlo direct ah kekriya? seri seri 😏";
  }
  if (/^sollu\.?$/i.test(latestUserMessage.trim())) {
    return "seri 😏 sollu da, twist ah";
  }
  if (/\bflirt panna|panna sonna/i.test(t)) {
    return "ayyo ivlo patient ah wait panniya 😭 seri flirt mode on 😏";
  }
  if (/\b(hy|hey)\b/i.test(t) && /\b(ilu|ily)\b/i.test(t)) {
    return "ayyo ivlo seekiram ah 😭";
  }
  if (/\bmiss bae\b/i.test(t)) {
    return "enna da indha bae promotion 😭😂";
  }
  if (/\bhindi\b/i.test(t)) {
    return "thoda thoda nu sonna — mass ah 😂 nee vera enna paakura?";
  }
  if (/\bday goes|day went|day go\b/i.test(t)) {
    return "cha, casual ah dha — okay okay 😂 nee enna scene?";
  }
  if (/\bpoo di|loose\b/i.test(t)) {
    return "hahaha calm down da 😂";
  }
  if (/\brepeat|pannite\b/i.test(t)) {
    return "ayyo sorry da 😭 vera twist try pannuren";
  }
  if (analysis.vibe === "flirty" || FLIRTY_MARKERS.test(t)) {
    return "hahaha fair 😏 nee romba scene ah";
  }
  if (analysis.vibe === "playful" || /haha|lol|😂/i.test(t)) {
    return partnerGender === "boy" ? "haha fair 😂" : "hahaha 😂 fair fair";
  }
  return englishVibeFallback(latestUserMessage, analysis, partnerGender);
}

const COACH_LEAK_PATTERNS = [
  /\b(as an ai|as a language model|i'?m here to help you practice)\b/i,
  /\b(communication coach|let me coach you)\b/i,
];

export const ENGLISH_BANNED_PHRASES = [
  /that'?s interesting/i,
  /i understand (where you'?re coming from)?/i,
  /what about you\??/i,
  /how are you (doing|today)\??/i,
  /tell me more about (yourself|you)/i,
  /as an ai/i,
  /language model/i,
];

const ENGLISH_LIST_LINE = /^\s*(\d+[.)]|[-*•])\s+/;

/** Tighten normal-English partner replies (lists, essays, coach-speak). */
export function sanitizeEnglishReply(
  reply: string,
  latestUserMessage: string,
  partnerGender: PartnerGender,
): string {
  let text = reply.trim();
  if (!text) return text;

  const analysis = detectTextingStyle(latestUserMessage, []);

  if (ENGLISH_BANNED_PHRASES.some((p) => p.test(text))) {
    return englishVibeFallback(latestUserMessage, analysis, partnerGender);
  }

  if (COACH_LEAK_PATTERNS.some((p) => p.test(text))) {
    return englishVibeFallback(latestUserMessage, analysis, partnerGender);
  }

  const lines = text
    .split(/\n/)
    .map((l) => l.replace(ENGLISH_LIST_LINE, "").trim())
    .filter(Boolean)
    .slice(0, 2);
  text = lines.join("\n");

  if (text.length > 220) {
    const cut = text.slice(0, 200);
    const lastStop = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("!"), cut.lastIndexOf("?"));
    text = (lastStop > 40 ? cut.slice(0, lastStop + 1) : cut).trim();
  }

  const questions = (text.match(/\?/g) ?? []).length;
  if (questions >= 2) {
    text = text.replace(/\?[^.!?\n]*$/, "").trim();
  }

  const smileys = (text.match(/😊/g) ?? []).length;
  if (smileys >= 2) {
    text = text.replace(/😊/g, "😂");
  }

  return text || englishVibeFallback(latestUserMessage, analysis, partnerGender);
}

/** Strip coach-speak and robotic Tanglish; gender-aware fallbacks when needed. */
export function sanitizePartnerReply(
  reply: string,
  latestUserMessage: string,
  recentUserTexts: string[] = [],
  partnerGender: PartnerGender = "girl",
): string {
  let text = reply.trim();
  const analysis = detectTextingStyle(latestUserMessage, recentUserTexts);

  if (!text) {
    return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
  }

  if (COACH_LEAK_PATTERNS.some((p) => p.test(text))) {
    return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
  }

  const wrongPartner =
    (partnerGender === "boy" && /\b(maya|she's texting as)\b/i.test(text)) ||
    (partnerGender === "girl" && /\b(alex|he's texting as)\b/i.test(text));
  if (wrongPartner) {
    return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
  }

  const isTanglish =
    analysis.primary === "romanized_regional" ||
    analysis.vibe === "tanglish" ||
    analysis.vibe === "flirty" ||
    isTanglishPracticeThread(recentUserTexts, latestUserMessage);

  if (!isTanglish) {
    return sanitizeEnglishReply(text, latestUserMessage, partnerGender);
  }

  if (looksRoboticTanglish(text)) {
    return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
  }

  for (const phrase of ROBOTIC_TANGlish_PHRASES) {
    const re = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    if (re.test(text) && text.split(/\s+/).length <= 12) {
      return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
    }
  }

  text = text.replace(/😊/g, "😂").replace(/(\?\s*){2,}/g, "?");
  const questions = (text.match(/\?/g) ?? []).length;
  if (questions >= 2) {
    text = text.replace(/\?[^.!?]*$/, "").trim();
  }

  if (partnerGender === "boy" && (text.match(/\bda\b/gi) ?? []).length >= 2 && text.length < 60) {
    return fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
  }

  return text || fallbackPartnerReply(latestUserMessage, analysis, partnerGender);
}

/** Force replies to connect to the user's last line (not a new topic). */
export function buildThreadContinuityPrompt(
  latestUserMessage: string,
  history: AIMessage[],
): string {
  const recent = history.slice(-8);
  const lines: string[] = [
    "THREAD CONTINUITY (mandatory):",
    `They JUST said: "${latestUserMessage.trim()}"`,
    "Your reply must directly respond to that line — same topic, same vibe. Never reset or ignore their request.",
  ];

  if (recent.length) {
    lines.push("Recent exchanges (stay consistent):");
    for (const m of recent) {
      const who = m.role === "user" ? "Them" : "You";
      lines.push(`${who}: ${m.content.slice(0, 140)}`);
    }
  }

  const t = latestUserMessage.trim().toLowerCase();
  if (/\b(tamil|tanglish)\b/i.test(t) && /\b(flirt|filrt)\b/i.test(t)) {
    lines.push(
      "They asked for flirt in Tamil/Tanglish — DO IT NOW (playful tease/shock). No meta questions like \"you want me to flirt?\".",
    );
  }
  if (/^sollu\.?$/i.test(latestUserMessage.trim())) {
    lines.push('"sollu" = go on / tell me — continue the flirt bit. Do NOT ask "nee enna panra".');
  }
  if (/\bflirt panna|panna sonna/i.test(t)) {
    lines.push("They reminded you they asked you to flirt — tease and flirt back, don't change subject.");
  }
  if (/\b(hy|hey)\b/i.test(t) && /\b(ilu|ily)\b/i.test(t)) {
    lines.push("Short flirty opener — playful shock (ivlo seekiram), not grammar coaching.");
  }
  if (/\bmiss bae\b/i.test(t)) {
    lines.push("Playful reaction to \"miss bae\" — tease the label, don't ask what they're doing.");
  }
  if (/\bhindi\b/i.test(t)) {
    lines.push("Answer about Hindi naturally, maybe one light follow-up — stay in banter mode.");
  }
  if (/\bday goes|day went|day go\b/i.test(t)) {
    lines.push("Casual day check-in — short answer + vibe match, not formal English.");
  }

  return lines.join("\n");
}

export function tanglishCoachingFocusOverride(): string {
  return "Mirror Tanglish banter; react and tease; almost never coach questions or emoji use.";
}
