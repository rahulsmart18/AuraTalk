import { withErrorHandling, parseBody, jsonOk, ApiError } from "@/lib/api/respond";
import { registerSchema } from "@/lib/validation/schemas";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/lib/db/models";
import { hashPassword, establishSession, getRequestMeta } from "@/lib/auth";

export const runtime = "nodejs";

export const POST = withErrorHandling(async (req) => {
  const { name, email, password } = await parseBody(req, registerSchema);

  await connectToDatabase();

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    throw new ApiError("An account with this email already exists.", 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({ name, email, passwordHash });

  await establishSession(
    { userId: user._id.toString(), email: user.email },
    getRequestMeta(req),
  );

  return jsonOk(
    { user: { id: user._id.toString(), name: user.name, email: user.email } },
    201,
  );
});
