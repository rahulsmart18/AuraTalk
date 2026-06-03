import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { miniCoachSchema } from "@/lib/validation/schemas";
import { getCurrentUserId } from "@/lib/auth";
import { generateMiniCoachInsight } from "@/lib/ai";
import { randomId } from "@/lib/utils";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, miniCoachSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const insight = await generateMiniCoachInsight({
    onboarding: parsed.onboarding,
    conversationStyle: parsed.conversationStyle,
    partnerGender: parsed.partnerGender,
    transcript: parsed.transcript,
  });

  return jsonOk({
    insight: {
      id: randomId(),
      createdAt: new Date().toISOString(),
      ...insight,
    },
  });
});
