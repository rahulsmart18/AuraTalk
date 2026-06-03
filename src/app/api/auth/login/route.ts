import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { loginSchema } from "@/lib/validation/schemas";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";
import { verifyPassword, establishSession, getRequestMeta } from "@/lib/auth";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const { email, password } = await parseBody(req, loginSchema);

  await connectToDatabase();

  const user = await User.findOne({ email });
  // Run a comparison even when the user is missing to reduce timing leakage,
  // then return the same generic error for both cases.
  const valid = await verifyPassword(password, user?.passwordHash ?? null);
  if (!user || !valid) {
    throw new ApiError("Invalid email or password.", 401);
  }

  await establishSession(
    { userId: user._id.toString(), email: user.email },
    getRequestMeta(req),
  );

  return jsonOk({
    user: { id: user._id.toString(), name: user.name, email: user.email },
  });
});
