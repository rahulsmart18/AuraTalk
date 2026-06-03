import type { ConversationStyle, OnboardingData, PartnerGender } from "@/types/chat";
import { buildChatSystemPrompt } from "@/lib/ai-prompt";
import type { AIChatMessage } from "@/lib/chat-history";
import {
  isTanglishPracticeThread,
  recentUserTextsFromHistory,
  sanitizePartnerReply,
  tanglishCoachingFocusOverride,
  textingStyleTemperature,
} from "@/lib/texting-style-engine";

type AIMessage = AIChatMessage | { role: "system"; content: string };

function toTranscript(messages: Array<{ role: string; content: string }>): AIChatMessage[] {
  return messages.filter(
    (m): m is AIChatMessage => m.role === "user" || m.role === "assistant",
  );
}

const baseUrl = process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1";
const model = process.env.AI_MODEL ?? "llama-3.3-70b-versatile";
const apiKey = process.env.AI_API_KEY;

export async function generateAIReply(params: {
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  history: AIChatMessage[];
  latestUserMessage: string;
  scenarioHint?: string;
  memorySummary?: string;
  coachingFocus?: string;
}) {
  if (!apiKey) {
    return "I can still coach you, but AI_API_KEY is missing. Add it in .env.local to enable live AI replies.";
  }

  const {
    onboarding,
    conversationStyle,
    partnerGender,
    history,
    latestUserMessage,
    scenarioHint,
    memorySummary,
    coachingFocus,
  } = params;

  const recentUserTexts = recentUserTextsFromHistory(history);
  const tanglishThread = isTanglishPracticeThread(recentUserTexts, latestUserMessage);
  const replyTemperature = textingStyleTemperature(
    latestUserMessage,
    recentUserTexts,
  );
  const focusLine = tanglishThread
    ? tanglishCoachingFocusOverride()
    : coachingFocus;

  const systemInstruction = buildChatSystemPrompt({
    onboarding,
    conversationStyle,
    partnerGender,
    history,
    latestUserMessage,
    scenarioHint,
    memorySummary,
    coachingFocus: focusLine,
    tanglishThread,
  });

  const messages: AIMessage[] = [
    { role: "system", content: systemInstruction.trim() },
    ...history.slice(-12),
    { role: "user", content: latestUserMessage },
  ];

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: replyTemperature,
      max_tokens: 280,
      messages,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI API error (${res.status}): ${text}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const raw =
    data.choices?.[0]?.message?.content?.trim() ?? "I did not catch that. Try again?";
  return sanitizePartnerReply(
    raw,
    latestUserMessage,
    recentUserTexts,
    partnerGender,
  );
}

export async function generateSessionFeedback(params: {
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  transcript: Array<{ role: string; content: string }>;
}) {
  const transcript = toTranscript(params.transcript);
  if (!apiKey) {
    return {
      strengths: ["You completed a full conversation and stayed engaged."],
      improvements: ["Add AI_API_KEY to receive detailed personalized feedback."],
      suggestedReply:
        "I appreciate your perspective. I want to communicate clearly and respectfully. What feels most important to you right now?",
      emotionalTone: "Calm",
      respectScore: 70,
      confidenceScore: 65,
      flowScore: 68,
      clarityScore: 66,
      curiosityScore: 65,
      toneScore: 70,
    };
  }

  const prompt = `
Analyze the user conversation coaching transcript and return strict JSON.

Return JSON shape:
{
  "strengths": ["..."],
  "improvements": ["..."],
  "suggestedReply": "...",
  "emotionalTone": "...",
  "respectScore": 0-100,
  "confidenceScore": 0-100,
  "flowScore": 0-100,
  "clarityScore": 0-100,
  "curiosityScore": 0-100,
  "toneScore": 0-100
}

Focus on confidence, respectful tone, emotional intelligence, clarity, conversation flow, and curiosity (follow-up questions).
Keep strengths/improvements each to max 4 short bullet points.
Practice partner: ${params.partnerGender === "boy" ? "Alex (guy)" : "Maya (girl)"}. Conversation style: ${params.conversationStyle}
User profile: ${params.onboarding.name}, ${params.onboarding.communicationLevel}, ${params.onboarding.confidenceLevel}
`;

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are an expert communication coach." },
        { role: "user", content: prompt },
        { role: "user", content: JSON.stringify(transcript.slice(-24)) },
      ],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Feedback AI API failed with status ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const raw = data.choices?.[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  return {
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
    suggestedReply:
      typeof parsed.suggestedReply === "string" ? parsed.suggestedReply : "",
    emotionalTone: typeof parsed.emotionalTone === "string" ? parsed.emotionalTone : "Balanced",
    respectScore:
      typeof parsed.respectScore === "number"
        ? Math.max(0, Math.min(100, Math.round(parsed.respectScore)))
        : 70,
    confidenceScore:
      typeof parsed.confidenceScore === "number"
        ? Math.max(0, Math.min(100, Math.round(parsed.confidenceScore)))
        : 65,
    flowScore: clampScore(parsed.flowScore, 68),
    clarityScore: clampScore(parsed.clarityScore, 66),
    curiosityScore: clampScore(parsed.curiosityScore, 65),
    toneScore: clampScore(parsed.toneScore, 70),
  };
}

function clampScore(value: unknown, fallback: number): number {
  return typeof value === "number"
    ? Math.max(0, Math.min(100, Math.round(value)))
    : fallback;
}

export async function generateMiniCoachInsight(params: {
  onboarding: OnboardingData;
  conversationStyle: ConversationStyle;
  partnerGender: PartnerGender;
  transcript: Array<{ role: string; content: string }>;
}) {
  const transcript = toTranscript(params.transcript);
  const fallback = {
    confidenceScore: 62,
    respectScore: 70,
    flowScore: 65,
    clarityScore: 64,
    toneScore: 68,
    tips: [
      "Ask one curious question to keep the flow going.",
      "Keep replies short and relaxed — confidence sounds effortless.",
    ],
  };

  if (!apiKey) return fallback;

  const userLines = transcript
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .slice(-8);
  const latestUser = userLines[userLines.length - 1] ?? "";
  const tanglish = isTanglishPracticeThread(userLines.slice(0, -1), latestUser);

  const prompt = tanglish
    ? `You are a communication coach reviewing a Tanglish/casual flirt practice chat.
Return strict JSON only:
{
  "confidenceScore": 0-100,
  "respectScore": 0-100,
  "flowScore": 0-100,
  "clarityScore": 0-100,
  "toneScore": 0-100,
  "tips": ["max 3 short actionable tips"]
}
Rules for tips: praise natural banter, callbacks, and matching energy. NEVER tell them to ask more questions, reduce emojis, or sound more formal. Focus on tease/reaction variety, avoiding repetitive partner lines, and keeping replies short.
Style: ${params.conversationStyle}. Partner: ${params.partnerGender}. User goal: ${params.onboarding.goal}.`
    : `You are a communication confidence coach. Analyze this short practice transcript snapshot.
Return strict JSON only:
{
  "confidenceScore": 0-100,
  "respectScore": 0-100,
  "flowScore": 0-100,
  "clarityScore": 0-100,
  "toneScore": 0-100,
  "tips": ["max 3 short actionable tips"]
}
Tips examples: ask more questions naturally, avoid over-complimenting early, keep replies shorter, show curiosity, improve flow.
Style: ${params.conversationStyle}. Partner: ${params.partnerGender}. User goal: ${params.onboarding.goal}.`;

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are an expert communication coach. JSON only." },
          { role: "user", content: prompt },
          { role: "user", content: JSON.stringify(transcript.slice(-16)) },
        ],
      }),
      cache: "no-store",
    });

    if (!res.ok) return fallback;

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const parsed = JSON.parse(data.choices?.[0]?.message?.content ?? "{}");

    return {
      confidenceScore: clampScore(parsed.confidenceScore, fallback.confidenceScore),
      respectScore: clampScore(parsed.respectScore, fallback.respectScore),
      flowScore: clampScore(parsed.flowScore, fallback.flowScore),
      clarityScore: clampScore(parsed.clarityScore, fallback.clarityScore),
      toneScore: clampScore(parsed.toneScore, fallback.toneScore),
      tips: Array.isArray(parsed.tips)
        ? parsed.tips.slice(0, 3).filter((t: unknown) => typeof t === "string")
        : fallback.tips,
    };
  } catch {
    return fallback;
  }
}
