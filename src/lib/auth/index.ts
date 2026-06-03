import { signAccessToken } from "./jwt";
import { createRefreshSession, type SessionMeta } from "./session";
import { setAuthCookies } from "./cookies";

export * from "./password";
export * from "./jwt";
export * from "./cookies";
export * from "./session";
export * from "./current-user";

/**
 * Issue a fresh access + refresh token pair for a user and write them to
 * httpOnly cookies. Call after a successful register / login / OAuth callback.
 */
export async function establishSession(
  user: { userId: string; email: string },
  meta: SessionMeta = {},
): Promise<void> {
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(user),
    createRefreshSession(user.userId, meta),
  ]);
  await setAuthCookies({ accessToken, refreshToken });
}
