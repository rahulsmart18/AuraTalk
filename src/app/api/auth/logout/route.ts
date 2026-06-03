import { withErrorHandling, jsonOk } from "@/lib/api/respond";
import { readAuthCookies, clearAuthCookies, revokeRefreshSession } from "@/lib/auth";

export const runtime = "nodejs";

export const POST = withErrorHandling(async () => {
  const { refreshToken } = await readAuthCookies();
  if (refreshToken) {
    await revokeRefreshSession(refreshToken);
  }
  await clearAuthCookies();
  return jsonOk({ ok: true });
});
