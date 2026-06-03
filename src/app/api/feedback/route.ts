import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { feedbackSchema } from "@/lib/validation/schemas";
import { getCurrentUserId } from "@/lib/auth";
import { getOwnedSession, saveFeedback } from "@/lib/db";
import { recordAnalysis } from "@/lib/progress";
import { generateSessionFeedback } from "@/lib/ai";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, feedbackSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const userId = await getCurrentUserId();
  if (!userId) throw new ApiError("Not authenticated", 401, "unauthenticated");

  if (parsed.sessionId) {
    const owned = await getOwnedSession(parsed.sessionId, userId);
    if (!owned) throw new ApiError("Invalid session for this user.", 403);
  }

  const feedback = await generateSessionFeedback({
    onboarding: parsed.onboarding,
    conversationStyle: parsed.conversationStyle,
    partnerGender: parsed.partnerGender,
    transcript: parsed.transcript,
  });

  if (parsed.sessionId) {
    await saveFeedback({ sessionId: parsed.sessionId, userId, feedback });
  }

  const communicationScore = Math.round(
    (feedback.respectScore + feedback.confidenceScore) / 2,
  );
  const progress = await recordAnalysis(userId, {
    confidenceScore: feedback.confidenceScore,
    communicationScore,
  });

  return jsonOk({
    feedback,
    progress: {
      confidenceScore: progress.confidenceScore,
      communicationScore: progress.communicationScore,
      xp: progress.xp,
    },
  });
});
