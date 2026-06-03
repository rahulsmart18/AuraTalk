import { withErrorHandling, jsonOk, jsonError } from "@/lib/api/respond";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";
import {
  readAuthCookies,
  clearAuthCookies,
  setAuthCookies,
  rotateRefreshSession,
  signAccessToken,
  getRequestMeta,
} from "@/lib/auth";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const { refreshToken } = await readAuthCookies();
  if (!refreshToken) {
    return jsonError("Not authenticated", 401, "unauthenticated");
  }

  const rotated = await rotateRefreshSession(refreshToken, getRequestMeta(req));
  if (!rotated) {
    await clearAuthCookies();
    return jsonError("Session expired. Please sign in again.", 401, "session_expired");
  }

  await connectToDatabase();
  const user = await User.findById(rotated.userId).lean();
  if (!user) {
    await clearAuthCookies();
    return jsonError("Account not found.", 401);
  }

  const accessToken = await signAccessToken({
    userId: rotated.userId,
    email: user.email,
  });
  await setAuthCookies({ accessToken, refreshToken: rotated.refreshToken });

  return jsonOk({
    user: { id: rotated.userId, name: user.name, email: user.email },
  });
});
