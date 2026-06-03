import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const feedbackSchema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "ChatSession",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

feedbackSchema.index({ sessionId: 1, createdAt: -1 });
feedbackSchema.index({ userId: 1, sessionId: 1, createdAt: -1 });

export type FeedbackDoc = InferSchemaType<typeof feedbackSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Feedback: Model<FeedbackDoc> =
  (mongoose.models.Feedback as Model<FeedbackDoc>) ??
  mongoose.model<FeedbackDoc>("Feedback", feedbackSchema);
