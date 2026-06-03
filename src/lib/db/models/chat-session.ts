import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const chatSessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    userName: { type: String, required: true, trim: true },
    userAge: { type: Number, required: true, min: 18 },
    /** Conversation style (legacy field name `personality`). */
    personality: { type: String, required: true, default: "Friendly" },
    partnerGender: { type: String, enum: ["girl", "boy"], default: "girl" },
    scenarioId: { type: String, default: "friendly" },
    title: { type: String, default: "Practice session", trim: true },
    pinned: { type: Boolean, default: false },
    preview: { type: String, default: "" },
    messageCount: { type: Number, default: 0 },
    lastMessageAt: { type: Date, default: Date.now },
    onboarding: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

chatSessionSchema.index({ userId: 1, pinned: -1, lastMessageAt: -1 });
chatSessionSchema.index({ userId: 1, personality: 1, createdAt: -1 });

export type ChatSessionDoc = InferSchemaType<typeof chatSessionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const ChatSession: Model<ChatSessionDoc> =
  (mongoose.models.ChatSession as Model<ChatSessionDoc>) ??
  mongoose.model<ChatSessionDoc>("ChatSession", chatSessionSchema);
