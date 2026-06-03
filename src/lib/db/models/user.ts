import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Optional: Google-only accounts have no password.
    passwordHash: { type: String, default: null },
    googleId: { type: String, default: null },
    avatarUrl: { type: String, default: null },

    // --- Demo subscription (NO real payment processing) ---
    plan: { type: String, enum: ["free", "pro"], default: "free", index: true },
    subscription: {
      status: {
        type: String,
        enum: ["active", "canceled", "none"],
        default: "none",
      },
      startedAt: { type: Date, default: null },
      renewsAt: { type: Date, default: null },
      // Marks the upgrade as a demo (no money moved).
      demo: { type: Boolean, default: true },
    },
  },
  { timestamps: true },
);

// Allow many docs without a googleId, but enforce uniqueness when present.
userSchema.index(
  { googleId: 1 },
  { unique: true, partialFilterExpression: { googleId: { $type: "string" } } },
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

export const User: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc>) ??
  mongoose.model<UserDoc>("User", userSchema);
