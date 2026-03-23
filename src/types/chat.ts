export const PERSONALITIES = [
  "Friendly",
  "Shy",
  "Confident",
  "Playful",
  "Egoistic",
  "Possessive",
  "Emotional",
] as const;

export type Personality = (typeof PERSONALITIES)[number];

export type ConfidenceLevel = "Low" | "Medium" | "High";
export type CommunicationLevel = "Beginner" | "Intermediate" | "Advanced";

export type OnboardingData = {
  name: string;
  age: number;
  traits: string[];
  communicationLevel: CommunicationLevel;
  confidenceLevel: ConfidenceLevel;
  biggestChallenge: string;
  recentSituation: string;
  goal: string;
};

export type MessageRole = "user" | "assistant" | "system";

export type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

export type SessionSummary = {
  strengths: string[];
  improvements: string[];
  suggestedReply: string;
  emotionalTone: string;
  respectScore: number;
  confidenceScore: number;
};
