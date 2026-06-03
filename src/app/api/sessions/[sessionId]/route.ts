import { withErrorHandling, parseBody, jsonOk, jsonError, ApiError } from "@/lib/api/respond";
import { patchSessionSchema } from "@/lib/validation/schemas";
import { getCurrentUser, getCurrentUserId } from "@/lib/auth";
import {
  deleteChatSession,
  getChatSessionMeta,
  listMessages,
  updateChatSession,
} from "@/lib/db";
import { isScenarioAllowed } from "@/lib/scenarios";
import { isConversationStyleAllowed } from "@/lib/style-access";
import type { Plan, ScenarioId } from "@/types/chat";

export const runtime = "nodejs";

export const GET = withErrorHandling(async (_req, ctx) => {
  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const { sessionId } = await ctx.params;
  if (typeof sessionId !== "string") return jsonError("Invalid session", 400);
  const meta = await getChatSessionMeta(sessionId, userId);
  if (!meta) return jsonError("Session not found", 404);

  const messages = await listMessages(sessionId, userId);
  return jsonOk({ session: meta, messages });
});

export const PATCH = withErrorHandling(async (req, ctx) => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");
  const userId = user._id.toString();
  const plan = (user.plan ?? "free") as Plan;

  const parsed = await parseBody(req, patchSessionSchema);
  const { sessionId } = await ctx.params;
  if (typeof sessionId !== "string") return jsonError("Invalid session", 400);

  if (parsed.scenario && !isScenarioAllowed(parsed.scenario as ScenarioId, plan)) {
    throw new ApiError("This scenario is part of AuraTalk Pro.", 402, "premium_required");
  }

  if (
    parsed.conversationStyle &&
    !isConversationStyleAllowed(parsed.conversationStyle, plan)
  ) {
    throw new ApiError("Dark Humor is part of AuraTalk Pro.", 402, "premium_required");
  }

  const updated = await updateChatSession(sessionId, userId, {
    title: parsed.title,
    pinned: parsed.pinned,
    conversationStyle: parsed.conversationStyle,
    partnerGender: parsed.partnerGender,
    scenarioId: parsed.scenario as ScenarioId | undefined,
  });

  if (!updated) return jsonError("Session not found", 404);
  return jsonOk({ session: updated });
});

export const DELETE = withErrorHandling(async (_req, ctx) => {
  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const { sessionId } = await ctx.params;
  if (typeof sessionId !== "string") return jsonError("Invalid session", 400);
  const ok = await deleteChatSession(sessionId, userId);
  if (!ok) return jsonError("Session not found", 404);
  return jsonOk({ deleted: true });
});
