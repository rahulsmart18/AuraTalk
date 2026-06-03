import { z } from "zod";
import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";

export const runtime = "nodejs";

const schema = z.object({
  cycle: z.enum(["monthly", "yearly"]).default("monthly"),
});

/**
 * DEMO ONLY — no real payment is processed. This simulates a successful
 * checkout and flips the account to the Pro plan for showcase / conversion
 * testing. Wire a real payment provider here in the future.
 */
export const POST = withErrorHandling(async (req) => {
  const { cycle } = await parseBody(req, schema);
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Not authenticated", 401, "unauthenticated");

  const startedAt = new Date();
  const renewsAt = new Date(startedAt);
  renewsAt.setDate(renewsAt.getDate() + (cycle === "yearly" ? 365 : 30));

  await connectToDatabase();
  await User.updateOne(
    { _id: user._id },
    {
      plan: "pro",
      subscription: {
        status: "active",
        startedAt,
        renewsAt,
        demo: true,
      },
    },
  );

  return jsonOk({
    plan: "pro",
    demo: true,
    subscription: {
      plan: "pro",
      status: "active",
      startedAt: startedAt.toISOString(),
      renewsAt: renewsAt.toISOString(),
      demo: true,
    },
  });
});
