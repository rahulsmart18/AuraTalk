import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

/**
 * Per-user gamification + usage state. Kept separate from the auth User doc so
 * frequent practice writes don't churn the user record.
 */
const progressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    xp: { type: Number, default: 0, min: 0 },
    confidenceScore: { type: Number, default: 0, min: 0, max: 100 },
    communicationScore: { type: Number, default: 0, min: 0, max: 100 },

    streakCurrent: { type: Number, default: 0, min: 0 },
    streakLongest: { type: Number, default: 0, min: 0 },
    lastPracticeDay: { type: String, default: null }, // YYYY-MM-DD (UTC)

    totalMessages: { type: Number, default: 0, min: 0 },
    totalSessions: { type: Number, default: 0, min: 0 },
    totalAnalyses: { type: Number, default: 0, min: 0 },

    badges: { type: [String], default: [] },

    // Rolling daily history (capped) used for the weekly chart.
    history: {
      type: [
        new Schema(
          {
            day: { type: String, required: true },
            messages: { type: Number, default: 0 },
            xp: { type: Number, default: 0 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },

    // Free-tier daily usage meter.
    usageDay: { type: String, default: null }, // YYYY-MM-DD
    usageMessages: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export type ProgressDoc = InferSchemaType<typeof progressSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Progress: Model<ProgressDoc> =
  (mongoose.models.Progress as Model<ProgressDoc>) ??
  mongoose.model<ProgressDoc>("Progress", progressSchema);
