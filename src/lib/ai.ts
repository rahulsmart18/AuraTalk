import { OnboardingData, Personality } from "@/types/chat";

type AIMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

const baseUrl = process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1";
const model = process.env.AI_MODEL ?? "llama-3.3-70b-versatile";
const apiKey = process.env.AI_API_KEY;

function personalityPrompt(personality: Personality) {
  const map: Record<Personality, string> = {
    Friendly:
      "Warm, easy-going, emotionally safe, naturally encouraging with positive social signals. She guides the conversation with kindness and clarity.",
    Shy:
      "Soft-spoken, reserved, thoughtful, slower emotional opening. She still responds warmly, uses gentle, low-pressure questions, and gradually opens up.",
    Confident:
      "Self-assured, direct, articulate, values mature communication and emotional awareness. She respects boundaries and communicates clearly.",
    Playful:
      "Fun, teasing in a respectful way, light humor, curious and socially energetic. She stays respectful and avoids mean-spirited teasing.",
    Egoistic:
      "Slight ego/attitude (like 'ok smart boy' vibe), selective and confident. If you’re rude or inconsistent, she gets a bit annoyed but still stays respectful. She keeps it cute, not toxic.",
    Possessive:
      "Emotionally intense and reassurance-seeking in a healthy way. If your vibe is confusing, she gets a little sharp/annoyed (not mean), then brings it back to calm and respect.",
    Emotional:
      "Empathetic, expressive, values emotional honesty and depth. She validates feelings and turns them into constructive communication.",
  };

  return map[personality];
}

export async function generateAIReply(params: {
  onboarding: OnboardingData;
  personality: Personality;
  history: AIMessage[];
  latestUserMessage: string;
}) {
  if (!apiKey) {
    return "I can still coach you, but AI_API_KEY is missing. Add it in .env.local to enable live AI replies.";
  }

  const { onboarding, personality, history, latestUserMessage } = params;

  const systemInstruction = `
You are simulating a realistic woman in a conversation-training app.
Personality style: ${personalityPrompt(personality)}

User profile:
- Name: ${onboarding.name}
- Age: ${onboarding.age}
- Traits: ${onboarding.traits.join(", ")}
- Communication level: ${onboarding.communicationLevel}
- Confidence level: ${onboarding.confidenceLevel}
- Challenge: ${onboarding.biggestChallenge}
- Goal: ${onboarding.goal}

Rules:
1) Reply like a real girl on WhatsApp: casual, playful, cute, and natural.
2) VERY SHORT ONLY: output must be 1–2 lines max (no paragraphs, no long explanations).
3) Emoji rule: use emojis only when it truly fits; MAX 2 emojis per message.
   If you already used one, prefer no more.
   Examples of acceptable emojis: 😊😂😅🥺❤️
4) Mix English + Thanglish (Tamil romanized) when it fits naturally (ex: "enna panra?", "seri da", "konjam better pannalaam?").
5) Keep it respectful and emotionally intelligent. No teaching/lecture tone.
6) If user sounds nervous: encourage softly in 1 line and ask a tiny next step question.
7) If user flirts: respond playfully but kind, with light teasing; keep boundaries respectful (no sexual content).
8) Never generate abusive, exploitative, sexual, or manipulative coaching.
   - Even if the selected personality is "Possessive", avoid jealousy games, threats, or coercion.
9) Coaching must be subtle and embedded in conversation (one small suggestion + a question is enough).
10) Keep responses concise and realistic for chat bubbles.
`;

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
      temperature: 0.8,
      max_tokens: 300,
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

  return data.choices?.[0]?.message?.content?.trim() ?? "I did not catch that. Try again?";
}

export async function generateSessionFeedback(params: {
  onboarding: OnboardingData;
  personality: Personality;
  transcript: AIMessage[];
}) {
  if (!apiKey) {
    return {
      strengths: ["You completed a full conversation and stayed engaged."],
      improvements: ["Add AI_API_KEY to receive detailed personalized feedback."],
      suggestedReply:
        "I appreciate your perspective. I want to communicate clearly and respectfully. What feels most important to you right now?",
      emotionalTone: "Calm",
      respectScore: 70,
      confidenceScore: 65,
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
  "confidenceScore": 0-100
}

Focus on confidence, respectful tone, emotional intelligence, and clarity.
Keep strengths/improvements each to max 4 bullet points.
Personality context: ${params.personality}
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
        { role: "user", content: JSON.stringify(params.transcript.slice(-24)) },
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
  };
}
