import { withErrorHandling, jsonOk, ApiError } from "@/lib/api/respond";
import { getCurrentUser } from "@/lib/auth";
import { getOrCreateProgress, toProgressData } from "@/lib/progress";
import type { Plan } from "@/types/chat";

export const runtime = "nodejs";

export const GET = withErrorHandling(async () => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const doc = await getOrCreateProgress(user._id.toString());
  return jsonOk({ progress: toProgressData(doc, (user.plan ?? "free") as Plan) });
});
