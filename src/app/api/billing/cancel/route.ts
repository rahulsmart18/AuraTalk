import { withErrorHandling, jsonOk, ApiError } from "@/lib/api/respond";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";

export const runtime = "nodejs";

/** DEMO ONLY — reverts the account to the free plan. */
export const POST = withErrorHandling(async () => {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");

  await connectToDatabase();
  await User.updateOne(
    { _id: user._id },
    {
      plan: "free",
      "subscription.status": "canceled",
      "subscription.renewsAt": null,
    },
  );

  return jsonOk({ plan: "free", demo: true });
});
