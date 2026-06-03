import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { getEnv } from "@/lib/env";

/**
 * Stateless access tokens signed with HS256 via `jose`. `jose` runs in the
 * edge runtime, so the same verification works in middleware and route
 * handlers. Refresh tokens are opaque + DB-backed (see session.ts), not JWTs.
 */

const ACCESS_TTL = "15m";
const ALG = "HS256";

export type AccessTokenClaims = JWTPayload & {
  sub: string;
  email: string;
};

function accessSecret(): Uint8Array {
  return new TextEncoder().encode(getEnv().JWT_ACCESS_SECRET);
}

export async function signAccessToken(input: {
  userId: string;
  email: string;
}): Promise<string> {
  return new SignJWT({ email: input.email })
    .setProtectedHeader({ alg: ALG })
    .setSubject(input.userId)
    .setIssuedAt()
    .setExpirationTime(ACCESS_TTL)
    .sign(accessSecret());
}

export async function verifyAccessToken(
  token: string,
): Promise<AccessTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, accessSecret());
    if (typeof payload.sub !== "string") return null;
    return payload as AccessTokenClaims;
  } catch {
    return null;
  }
}
