import type { ScenarioId } from "@/types/chat";

export type Scenario = {
  id: ScenarioId;
  title: string;
  tagline: string;
  description: string;
  /** lucide-react icon name, mapped on the client. */
  icon: string;
  premium: boolean;
  /** Extra guidance injected into the AI system prompt. */
  hint: string;
};

export const SCENARIOS: Scenario[] = [
  {
    id: "friendly",
    title: "Friendly Chat",
    tagline: "Warm up with low-pressure small talk",
    description:
      "A relaxed, judgment-free conversation to help you find your rhythm.",
    icon: "Smile",
    premium: false,
    hint: "This is a casual, friendly chat. Keep it light, warm, and encouraging. Help the user relax.",
  },
  {
    id: "shy",
    title: "Shy Mode",
    tagline: "Practice gentle, slow-opening conversations",
    description:
      "The partner opens up gradually — perfect if you get nervous early on.",
    icon: "Leaf",
    premium: false,
    hint: "The partner is a little reserved and opens up slowly. Use short, low-pressure replies and gentle questions.",
  },
  {
    id: "confidence",
    title: "Confidence Building",
    tagline: "Train assertive, self-assured replies",
    description:
      "Learn to express yourself clearly and hold space in a conversation.",
    icon: "Sparkles",
    premium: false,
    hint: "Focus on building the user's confidence. Gently nudge them toward clearer, more assured phrasing.",
  },
  {
    id: "interview",
    title: "Interview Practice",
    tagline: "Rehearse calm, structured answers",
    description:
      "Simulate common interview questions and practice composed responses.",
    icon: "Briefcase",
    premium: true,
    hint: "Act as a friendly interviewer. Ask realistic interview questions one at a time and give brief, supportive coaching.",
  },
  {
    id: "crush",
    title: "Crush Texting",
    tagline: "Flirt respectfully without the panic",
    description:
      "Practice playful, respectful texting and beat the over-thinking.",
    icon: "Heart",
    premium: true,
    hint: "Crush texting practice with a woman who can be flirty, funny, shy-blush, impressed, or lightly jealous — mood follows his messages. Playful teasing, emotional reactions, never explicit. Build tension slowly like real texting.",
  },
  {
    id: "networking",
    title: "Small Talk & Networking",
    tagline: "Make memorable first impressions",
    description:
      "Practice introductions, small talk, and keeping a conversation flowing.",
    icon: "Users",
    premium: true,
    hint: "Simulate a networking or social event. Help the user with introductions, small talk, and graceful topic transitions.",
  },
  {
    id: "difficult",
    title: "Difficult Conversations",
    tagline: "Handle tension with calm and respect",
    description:
      "Rehearse boundaries, disagreements, and emotionally charged moments.",
    icon: "ShieldCheck",
    premium: true,
    hint: "Simulate a slightly tense but respectful conversation. Coach the user to stay calm, set boundaries, and communicate with empathy.",
  },
];

export const SCENARIO_MAP: Record<ScenarioId, Scenario> = SCENARIOS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<ScenarioId, Scenario>,
);

export const FREE_SCENARIOS = SCENARIOS.filter((s) => !s.premium).map((s) => s.id);

export function isScenarioAllowed(id: ScenarioId, plan: "free" | "pro"): boolean {
  if (plan === "pro") return true;
  return !SCENARIO_MAP[id]?.premium;
}
