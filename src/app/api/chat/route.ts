import { withErrorHandling, parseBody, jsonOk, jsonError, ApiError } from "@/lib/api/respond";
import { chatSchema } from "@/lib/validation/schemas";
import { getCurrentUser } from "@/lib/auth";
import { getOwnedSession, saveMessagePair } from "@/lib/db";
import {
  resolveHistoryForAI,
  recentUserTextsFromAIHistory,
} from "@/lib/chat-history";
import {
  recordMessageInMemory,
  getCommunicationMemory,
  memoryCoachingFocus,
} from "@/lib/communication-memory";
import { checkUsage, recordPractice } from "@/lib/progress";
import { generateAIReply } from "@/lib/ai";
import { SCENARIO_MAP, isScenarioAllowed } from "@/lib/scenarios";
import { isConversationStyleAllowed } from "@/lib/style-access";
import { type ChatMessage, type Plan } from "@/types/chat";
import { randomId } from "@/lib/utils";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, chatSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");
  const userId = user._id.toString();
  const plan = (user.plan ?? "free") as Plan;

  // Premium scenario gating.
  if (parsed.scenario && !isScenarioAllowed(parsed.scenario, plan)) {
    return jsonError(
      "This scenario is part of AuraTalk Pro.",
      402,
      "premium_required",
    );
  }

  // Free-tier daily usage gate.
  const usage = await checkUsage(userId, plan);
  if (!usage.allowed) {
    return jsonError(
      "You've reached today's free practice limit.",
      402,
      "limit_reached",
    );
  }

  if (parsed.sessionId) {
    const owned = await getOwnedSession(parsed.sessionId, userId);
    if (!owned) throw new ApiError("Invalid session for this user.", 403);
  }

  if (!isConversationStyleAllowed(parsed.conversationStyle, plan)) {
    return jsonError("Dark Humor is part of AuraTalk Pro.", 402, "premium_required");
  }

  const history = await resolveHistoryForAI({
    sessionId: parsed.sessionId,
    userId,
    clientHistory: parsed.history,
    latestUserMessage: parsed.latestUserMessage,
  });

  // Request body reflects current UI; do not override with stale session meta.
  const scenarioId = parsed.scenario ?? "friendly";
  const partnerGender = parsed.partnerGender;
  const scenarioHint = scenarioId ? SCENARIO_MAP[scenarioId]?.hint : undefined;

  const memory = await getCommunicationMemory(userId);
  const memoryFocus = memoryCoachingFocus(
    memory,
    recentUserTextsFromAIHistory(history, 6),
    parsed.latestUserMessage,
  );

  const assistantText = await generateAIReply({
    onboarding: parsed.onboarding,
    conversationStyle: parsed.conversationStyle,
    partnerGender,
    history,
    latestUserMessage: parsed.latestUserMessage,
    scenarioHint,
    memorySummary: memory?.coachingSummary,
    coachingFocus: memoryFocus,
  });

  const assistantMessage: ChatMessage = {
    id: randomId(),
    role: "assistant",
    content: assistantText,
    createdAt: new Date().toISOString(),
  };

  if (parsed.sessionId) {
    const userMessage: ChatMessage = {
      id: randomId(),
      role: "user",
      content: parsed.latestUserMessage,
      createdAt: new Date().toISOString(),
    };
    await saveMessagePair(parsed.sessionId, userId, userMessage, assistantMessage);
    const recentUser = recentUserTextsFromAIHistory(history, 5);
    await recordMessageInMemory(
      userId,
      parsed.onboarding,
      parsed.latestUserMessage,
      recentUser,
    );
  }

  const progress = await recordPractice(userId, 1);
  const nextUsage = await checkUsage(userId, plan);

  return jsonOk({
    message: assistantMessage,
    usage: nextUsage,
    xp: progress.xp,
    streak: progress.streakCurrent,
  });
});
