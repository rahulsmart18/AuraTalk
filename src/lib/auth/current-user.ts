import { connectToDatabase } from "@/lib/db/connect";
import { User, type UserDoc } from "@/lib/db/models";
import { readAuthCookies } from "./cookies";
import { verifyAccessToken, type AccessTokenClaims } from "./jwt";
import type { SessionMeta } from "./session";

/** Verified access-token claims from the request cookies, or null. */
export async function getAuthClaims(): Promise<AccessTokenClaims | null> {
  const { accessToken } = await readAuthCookies();
  if (!accessToken) return null;
  return verifyAccessToken(accessToken);
}

/** Authenticated user id, or null when not signed in. */
export async function getCurrentUserId(): Promise<string | null> {
  const claims = await getAuthClaims();
  return claims?.sub ?? null;
}

/** Full (lean) user document for the current request, or null. */
export async function getCurrentUser(): Promise<
  (UserDoc & { _id: import("mongoose").Types.ObjectId }) | null
> {
  const userId = await getCurrentUserId();
  if (!userId) return null;
  await connectToDatabase();
  const user = await User.findById(userId).lean<UserDoc>();
  return user ?? null;
}

/** Extract client metadata for refresh-session bookkeeping. */
export function getRequestMeta(req: Request): SessionMeta {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;
  return {
    userAgent: req.headers.get("user-agent"),
    ip,
  };
}
