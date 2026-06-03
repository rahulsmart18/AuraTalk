import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { withErrorHandling, jsonError } from "@/lib/api/respond";
import { getEnv, isGoogleAuthConfigured } from "@/lib/env";
import { getGoogleAuthUrl } from "@/lib/auth/google";

export const runtime = "nodejs";

export const GET = withErrorHandling(async () => {
  if (!isGoogleAuthConfigured()) {
    return jsonError("Google sign-in is not configured.", 404, "not_configured");
  }

  const state = randomBytes(16).toString("hex");
  const store = await cookies();
  store.set("g_state", state, {
    httpOnly: true,
    secure: getEnv().NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return Response.redirect(getGoogleAuthUrl(state), 302);
});
