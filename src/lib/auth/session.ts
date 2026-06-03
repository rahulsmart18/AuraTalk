import { randomBytes, createHash } from "node:crypto";
import { connectToDatabase } from "@/lib/db/connect";
import { Session } from "@/lib/db/models";

const REFRESH_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export type SessionMeta = {
  userAgent?: string | null;
  ip?: string | null;
};

function generateToken(): string {
  return randomBytes(48).toString("base64url");
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Create a new refresh session and return the raw (un-hashed) token. */
export async function createRefreshSession(
  userId: string,
  meta: SessionMeta = {},
): Promise<string> {
  await connectToDatabase();
  const token = generateToken();
  await Session.create({
    userId,
    tokenHash: hashToken(token),
    userAgent: meta.userAgent ?? null,
    ip: meta.ip ?? null,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return token;
}

/**
 * Validate a refresh token and rotate it (single-use). Returns the userId and
 * a freshly issued refresh token, or null if the token is invalid/expired.
 */
export async function rotateRefreshSession(
  rawToken: string,
  meta: SessionMeta = {},
): Promise<{ userId: string; refreshToken: string } | null> {
  await connectToDatabase();
  const tokenHash = hashToken(rawToken);

  // Atomically consume the old session so a token cannot be replayed.
  const existing = await Session.findOneAndDelete({ tokenHash }).lean();
  if (!existing) return null;
  if (existing.expiresAt.getTime() < Date.now()) return null;

  const userId = String(existing.userId);
  const refreshToken = await createRefreshSession(userId, meta);
  return { userId, refreshToken };
}

export async function revokeRefreshSession(rawToken: string): Promise<void> {
  await connectToDatabase();
  await Session.deleteOne({ tokenHash: hashToken(rawToken) });
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await connectToDatabase();
  await Session.deleteMany({ userId });
}
