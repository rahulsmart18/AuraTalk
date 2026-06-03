import { withErrorHandling, parseBody, jsonOk, jsonError, ApiError } from "@/lib/api/respond";
import { sessionSchema } from "@/lib/validation/schemas";
import { getCurrentUserId } from "@/lib/auth";
import { createChatSessionWithWelcome, listMessages } from "@/lib/db";
import { recordSessionStarted } from "@/lib/progress";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, sessionSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const { sessionId, welcome, meta } = await createChatSessionWithWelcome({
    userId,
    onboarding: parsed.onboarding,
    conversationStyle: parsed.conversationStyle,
    partnerGender: parsed.partnerGender,
    scenarioId: parsed.scenario,
    title: parsed.title,
  });
  await recordSessionStarted(userId);

  return jsonOk({ sessionId, session: meta, messages: [welcome] });
});

export const GET = withErrorHandling(async (req) => {
  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const url = new URL(req.url);
  const sessionId = url.searchParams.get("sessionId");
  if (!sessionId) {
    return jsonError("sessionId is required", 400);
  }

  const messages = await listMessages(sessionId, userId);
  return jsonOk({ messages });
});
