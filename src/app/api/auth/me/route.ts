import { withErrorHandling, jsonOk, jsonError } from "@/lib/api/respond";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export const GET = withErrorHandling(async () => {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Not authenticated", 401, "unauthenticated");
  }
  const sub = user.subscription;
  return jsonOk({
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl ?? null,
      plan: user.plan ?? "free",
      subscription: {
        plan: user.plan ?? "free",
        status: sub?.status ?? "none",
        startedAt: sub?.startedAt ? new Date(sub.startedAt).toISOString() : null,
        renewsAt: sub?.renewsAt ? new Date(sub.renewsAt).toISOString() : null,
        demo: sub?.demo ?? true,
      },
    },
  });
});
