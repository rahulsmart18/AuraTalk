/**
 * Offline checks for chat history + reply sanitization + prompt size.
 * Run: npm run eval:chat
 */
import assert from "node:assert/strict";
import {
  stripTrailingDuplicateUser,
  clientHistoryToAI,
  recentUserTextsFromAIHistory,
  AI_CONTEXT_MESSAGE_LIMIT,
} from "../src/lib/chat-history";
import {
  sanitizePartnerReply,
  sanitizeEnglishReply,
  ENGLISH_BANNED_PHRASES,
} from "../src/lib/texting-style-engine";
import { buildChatSystemPrompt } from "../src/lib/ai-prompt";
import type { OnboardingData } from "../src/types/chat";

const onboarding: OnboardingData = {
  name: "Sam",
  age: 22,
  traits: ["shy"],
  communicationLevel: "Beginner",
  confidenceLevel: "Low",
  biggestChallenge: "starting conversations",
  recentSituation: "dating apps",
  goal: "text with more confidence",
  partnerGender: "girl",
};

function assertMaxQuestions(text: string, max: number) {
  const n = (text.match(/\?/g) ?? []).length;
  assert.ok(n <= max, `expected ≤${max} questions, got ${n}: ${text}`);
}

function assertMaxLines(text: string, max: number) {
  const lines = text.split(/\n/).filter((l) => l.trim());
  assert.ok(lines.length <= max, `expected ≤${max} lines, got ${lines.length}: ${text}`);
}

// --- History dedupe ---
{
  const history = stripTrailingDuplicateUser(
    [
      { role: "assistant", content: "hey" },
      { role: "user", content: "hi there" },
    ],
    "hi there",
  );
  assert.equal(history.length, 1);
  assert.equal(history[0]?.role, "assistant");
}

{
  const sliced = clientHistoryToAI([
    { role: "user", content: "a" },
    { role: "assistant", content: "b" },
    { role: "system", content: "ignore" },
  ]);
  assert.equal(sliced.length, 2);
}

// --- English sanitizer ---
{
  const out = sanitizeEnglishReply(
    "That's interesting! How are you doing today? What about you?",
    "hey",
    "girl",
  );
  assert.ok(!ENGLISH_BANNED_PHRASES.some((p) => p.test(out)), `banned leak: ${out}`);
  assertMaxQuestions(out, 1);
}

{
  const out = sanitizePartnerReply(
    "- First point\n- Second point\n- Third",
    "hello",
    [],
    "boy",
  );
  assertMaxLines(out, 2);
  assert.ok(out.length <= 220, `too long: ${out.length}`);
}

{
  const tanglish = sanitizePartnerReply(
    "nee enna panra da?",
    "tamil flirt panna",
    ["tamil flirt"],
    "girl",
  );
  assert.ok(
    tanglish.length > 0 && tanglish !== "nee enna panra da?",
    "robotic tanglish should be replaced",
  );
}

{
  const users = recentUserTextsFromAIHistory(
    [
      { role: "user", content: "hey" },
      { role: "assistant", content: "lol hey" },
    ],
    6,
  );
  assert.equal(users.length, 1);
  assert.equal(users[0], "hey");
}

// --- Prompt budget ---
{
  const prompt = buildChatSystemPrompt({
    onboarding,
    conversationStyle: "Friendly",
    partnerGender: "girl",
    history: [{ role: "user", content: "hey" }],
    latestUserMessage: "hey",
    tanglishThread: false,
  });
  assert.ok(prompt.length < 12_000, `system prompt too large: ${prompt.length}`);
  assert.match(prompt, /Texting rules:/);
  assert.match(prompt, /Maya/);
}

{
  const compact = buildChatSystemPrompt({
    onboarding,
    conversationStyle: "Playful",
    partnerGender: "boy",
    history: [],
    latestUserMessage: "Hello, how was your day going?",
    tanglishThread: false,
  });
  assert.ok(
    !compact.includes("ADAPTIVE TEXTING STYLE") ||
      compact.length < 10_000,
    "casual opener may include style block",
  );
}

console.log("eval:chat — all checks passed");
console.log(`  AI_CONTEXT_MESSAGE_LIMIT = ${AI_CONTEXT_MESSAGE_LIMIT}`);
