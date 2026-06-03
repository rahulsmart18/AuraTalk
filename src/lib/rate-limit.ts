import { getEnv, isUpstashConfigured } from "@/lib/env";

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
};

type Options = {
  /** Max requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
};

// --- In-memory fallback (per-instance, best-effort) -------------------------
const memoryStore = new Map<string, { count: number; expiresAt: number }>();

function memoryLimit(key: string, opts: Options): RateLimitResult {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || entry.expiresAt <= now) {
    memoryStore.set(key, { count: 1, expiresAt: now + opts.windowMs });
    return {
      success: true,
      limit: opts.limit,
      remaining: opts.limit - 1,
      resetMs: opts.windowMs,
    };
  }

  entry.count += 1;
  const remaining = Math.max(0, opts.limit - entry.count);
  return {
    success: entry.count <= opts.limit,
    limit: opts.limit,
    remaining,
    resetMs: entry.expiresAt - now,
  };
}

// --- Upstash Redis (distributed, via REST pipeline) -------------------------
async function upstashLimit(
  key: string,
  opts: Options,
): Promise<RateLimitResult> {
  const env = getEnv();
  const windowStart = Math.floor(Date.now() / opts.windowMs);
  const redisKey = `rl:${key}:${windowStart}`;

  const res = await fetch(`${env.UPSTASH_REDIS_REST_URL}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["PEXPIRE", redisKey, String(opts.windowMs), "NX"],
    ]),
    cache: "no-store",
  });

  if (!res.ok) {
    // Fail open to in-memory rather than blocking traffic on Redis errors.
    return memoryLimit(key, opts);
  }

  const data = (await res.json()) as Array<{ result: number }>;
  const count = data[0]?.result ?? 1;
  const remaining = Math.max(0, opts.limit - count);

  return {
    success: count <= opts.limit,
    limit: opts.limit,
    remaining,
    resetMs: opts.windowMs,
  };
}

/**
 * Rate limit an identifier (typically `${ip}:${route}`). Uses Upstash when
 * configured, otherwise an in-memory limiter scoped to the current instance.
 */
export async function rateLimit(
  key: string,
  opts: Options,
): Promise<RateLimitResult> {
  try {
    if (isUpstashConfigured()) return await upstashLimit(key, opts);
  } catch {
    // ignore and fall through to memory
  }
  return memoryLimit(key, opts);
}
