import { z } from "zod";
import { CONVERSATION_STYLES } from "@/types/chat";

export const onboardingSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  age: z.coerce
    .number()
    .int("Age must be a whole number")
    .min(18, "You must be 18 or older")
    .max(120),
  partnerGender: z.enum(["girl", "boy"]).optional().default("girl"),
  socialPresence: z.enum(["feminine", "masculine", "neutral"]).optional().default("neutral"),
  traits: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  communicationLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  confidenceLevel: z.enum(["Low", "Medium", "High"]),
  biggestChallenge: z.string().trim().max(2000).default(""),
  recentSituation: z.string().trim().max(2000).default(""),
  goal: z.string().trim().max(2000).default(""),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(128),
});

const historyMessageSchema = z.object({
  role: z.enum(["system", "user", "assistant"]),
  content: z.string().max(8000),
});

const scenarioEnum = z.enum([
  "friendly",
  "shy",
  "confidence",
  "interview",
  "crush",
  "networking",
  "difficult",
]);

const conversationStyleSchema = z.enum(CONVERSATION_STYLES);
const partnerGenderSchema = z.enum(["girl", "boy"]);

export const chatSchema = z
  .object({
    sessionId: z.string().nullable().optional(),
    onboarding: onboardingSchema,
    conversationStyle: conversationStyleSchema.optional(),
    personality: conversationStyleSchema.optional(),
    partnerGender: partnerGenderSchema.optional(),
    scenario: scenarioEnum.optional(),
    history: z.array(historyMessageSchema).max(100),
    latestUserMessage: z.string().trim().min(1, "Message cannot be empty").max(4000),
  })
  .transform((v) => ({
    ...v,
    conversationStyle: v.conversationStyle ?? v.personality ?? "Friendly",
    partnerGender: v.partnerGender ?? v.onboarding.partnerGender ?? "girl",
  }));

export const sessionSchema = z
  .object({
    onboarding: onboardingSchema,
    conversationStyle: conversationStyleSchema.optional(),
    personality: conversationStyleSchema.optional(),
    partnerGender: partnerGenderSchema.optional(),
    scenario: scenarioEnum.optional(),
    title: z.string().trim().min(1).max(120).optional(),
  })
  .transform((v) => ({
    onboarding: v.onboarding,
    conversationStyle: v.conversationStyle ?? v.personality ?? "Friendly",
    partnerGender: v.partnerGender ?? v.onboarding.partnerGender ?? "girl",
    scenario: v.scenario,
    title: v.title,
  }));

export const createSessionSchema = sessionSchema;

export const patchSessionSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    pinned: z.boolean().optional(),
    conversationStyle: conversationStyleSchema.optional(),
    personality: conversationStyleSchema.optional(),
    partnerGender: partnerGenderSchema.optional(),
    scenario: scenarioEnum.optional(),
  })
  .transform((v) => ({
    title: v.title,
    pinned: v.pinned,
    conversationStyle: v.conversationStyle ?? v.personality,
    partnerGender: v.partnerGender,
    scenario: v.scenario,
  }));

export const feedbackSchema = z
  .object({
    sessionId: z.string().nullable().optional(),
    onboarding: onboardingSchema,
    conversationStyle: conversationStyleSchema.optional(),
    personality: conversationStyleSchema.optional(),
    partnerGender: partnerGenderSchema.optional(),
    transcript: z.array(historyMessageSchema).max(200),
  })
  .transform((v) => ({
    ...v,
    conversationStyle: v.conversationStyle ?? v.personality ?? "Friendly",
    partnerGender: v.partnerGender ?? v.onboarding.partnerGender ?? "girl",
  }));

export const miniCoachSchema = z
  .object({
    onboarding: onboardingSchema,
    conversationStyle: conversationStyleSchema.optional(),
    personality: conversationStyleSchema.optional(),
    partnerGender: partnerGenderSchema.optional(),
    transcript: z.array(historyMessageSchema).max(100),
  })
  .transform((v) => ({
    ...v,
    conversationStyle: v.conversationStyle ?? v.personality ?? "Friendly",
    partnerGender: v.partnerGender ?? v.onboarding.partnerGender ?? "girl",
  }));

export const profileSchema = z.object({
  onboarding: onboardingSchema,
});
