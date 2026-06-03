import { z } from "zod";

/**
 * Centralized, lazily-validated environment configuration.
 *
 * Validation runs on first access (not at import time) so that builds and
 * edge bundles do not crash when a value is only injected at runtime. Required
 * secrets fail fast with a readable message the first time they are needed.
 */

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  // Database
  MONGODB_URI: z
    .string()
    .min(1, "MONGODB_URI is required")
    .refine(
      (v) => v.startsWith("mongodb://") || v.startsWith("mongodb+srv://"),
      "MONGODB_URI must be a valid MongoDB connection string",
    ),
  MONGODB_DB_NAME: z.string().min(1).optional(),

  // Auth secrets (must be long & random in production)
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),

  // Public app URL, used for OAuth redirects and cookies.
  APP_URL: z.string().url().optional(),

  // AI provider (optional — app degrades gracefully without it)
  AI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().url().default("https://api.groq.com/openai/v1"),
  AI_MODEL: z.string().default("llama-3.3-70b-versatile"),

  // Google OAuth (optional — feature is hidden when not configured)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // Upstash rate limiting (optional — falls back to in-memory limiter)
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(
      `Invalid environment configuration:\n${issues}\n` +
        "Check your .env.local against .env.example.",
    );
  }

  cached = parsed.data;
  return cached;
}

/** True when Google OAuth is fully configured and can be offered to users. */
export function isGoogleAuthConfigured(): boolean {
  const e = getEnv();
  return Boolean(e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET);
}

/** Like `isGoogleAuthConfigured` but never throws (safe for UI rendering). */
export function safeIsGoogleAuthConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** True when Upstash-backed distributed rate limiting is available. */
export function isUpstashConfigured(): boolean {
  const e = getEnv();
  return Boolean(e.UPSTASH_REDIS_REST_URL && e.UPSTASH_REDIS_REST_TOKEN);
}

/** Resolve the canonical app origin (used for OAuth redirect URIs). */
export function getAppUrl(): string {
  const e = getEnv();
  if (e.APP_URL) return e.APP_URL.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
