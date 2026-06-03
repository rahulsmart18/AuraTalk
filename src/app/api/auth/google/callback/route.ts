import { cookies } from "next/headers";
import { withErrorHandling, jsonError } from "@/lib/api/respond";
import { getEnv, getAppUrl, isGoogleAuthConfigured } from "@/lib/env";
import { exchangeGoogleCode } from "@/lib/auth/google";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";
import { establishSession, getRequestMeta } from "@/lib/auth";

export const runtime = "nodejs";

export const GET = withErrorHandling(async (req) => {
  if (!isGoogleAuthConfigured()) {
    return jsonError("Google sign-in is not configured.", 404, "not_configured");
  }

  const appUrl = getAppUrl();
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const store = await cookies();
  const savedState = store.get("g_state")?.value ?? null;
  // Consume the state cookie regardless of outcome.
  store.set("g_state", "", {
    httpOnly: true,
    secure: getEnv().NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  if (!code || !state || !savedState || state !== savedState) {
    return Response.redirect(`${appUrl}/login?error=oauth_state`, 302);
  }

  const profile = await exchangeGoogleCode(code);

  await connectToDatabase();
  let user = await User.findOne({
    $or: [{ googleId: profile.sub }, { email: profile.email }],
  });

  if (!user) {
    user = await User.create({
      email: profile.email,
      name: profile.name,
      googleId: profile.sub,
      avatarUrl: profile.picture,
    });
  } else if (!user.googleId) {
    // Link Google to an existing email/password account.
    user.googleId = profile.sub;
    if (!user.avatarUrl) user.avatarUrl = profile.picture;
    await user.save();
  }

  await establishSession(
    { userId: user._id.toString(), email: user.email },
    getRequestMeta(req),
  );

  return Response.redirect(`${appUrl}/chat`, 302);
});
