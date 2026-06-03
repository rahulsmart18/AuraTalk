import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { profileSchema } from "@/lib/validation/schemas";
import { getCurrentUser } from "@/lib/auth";
import { upsertProfile, getProfileOnboarding } from "@/lib/db";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const parsed = await parseBody(req, profileSchema);

  if (parsed.onboarding.age < 18) {
    throw new ApiError("Only 18+ users can use this app.", 403);
  }

  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");

  await upsertProfile({
    userId: user._id.toString(),
    email: user.email,
    onboarding: parsed.onboarding,
  });

  return jsonOk({ ok: true });
});

export const GET = withErrorHandling(async () => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const onboarding = await getProfileOnboarding(user._id.toString());
  return jsonOk({ onboarding });
});
