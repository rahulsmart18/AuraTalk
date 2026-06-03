import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { createSessionSchema } from "@/lib/validation/schemas";
import { getCurrentUser } from "@/lib/auth";
import { createChatSessionWithWelcome, listUserChatSessions } from "@/lib/db";
import { getCommunicationMemory } from "@/lib/communication-memory";
import { recordSessionStarted } from "@/lib/progress";
import { isScenarioAllowed } from "@/lib/scenarios";
import { isConversationStyleAllowed } from "@/lib/style-access";
import { FREE_SESSION_HISTORY_LIMIT, SESSION_RETENTION_DAYS } from "@/lib/premium-limits";
import type { Plan } from "@/types/chat";

export const runtime = "nodejs";

export const GET = withErrorHandling(async () => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");
  const userId = user._id.toString();
  const plan = (user.plan ?? "free") as Plan;
  const isPro = plan === "pro";

  const sessions = await listUserChatSessions(userId, 80);
  const memory = await getCommunicationMemory(userId);
  const historyLimit = isPro ? -1 : FREE_SESSION_HISTORY_LIMIT;

  return jsonOk({
    sessions,
    memory,
    historyLimit,
    isPro,
    lockedCount: isPro ? 0 : Math.max(0, sessions.length - FREE_SESSION_HISTORY_LIMIT),
    retentionDays: SESSION_RETENTION_DAYS,
  });
});

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, createSessionSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");
  const userId = user._id.toString();
  const plan = (user.plan ?? "free") as Plan;
  const scenarioId = parsed.scenario ?? "friendly";

  if (!isScenarioAllowed(scenarioId, plan)) {
    throw new ApiError("This scenario is part of AuraTalk Pro.", 402, "premium_required");
  }

  if (!isConversationStyleAllowed(parsed.conversationStyle, plan)) {
    throw new ApiError("Dark Humor is part of AuraTalk Pro.", 402, "premium_required");
  }

  const { sessionId, welcome, meta } = await createChatSessionWithWelcome({
    userId,
    onboarding: parsed.onboarding,
    conversationStyle: parsed.conversationStyle,
    partnerGender: parsed.partnerGender,
    scenarioId,
    title: parsed.title,
  });

  await recordSessionStarted(userId);

  return jsonOk({
    sessionId,
    session: meta,
    messages: [welcome],
  });
});
