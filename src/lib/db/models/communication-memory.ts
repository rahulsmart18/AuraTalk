import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const patternSchema = new Schema(
  {
    tag: { type: String, required: true },
    count: { type: Number, default: 1 },
    lastSeen: { type: Date, default: Date.now },
  },
  { _id: false },
);

const communicationMemorySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    confidenceLevel: { type: String, default: "Low" },
    communicationGoal: { type: String, default: "" },
    preferredCoachingStyle: { type: String, default: "gentle" },
    focusAreas: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    patterns: { type: [patternSchema], default: [] },
    /** Condensed summary injected into AI system prompts. */
    coachingSummary: { type: String, default: "" },
    totalUserMessages: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type CommunicationMemoryDoc = InferSchemaType<
  typeof communicationMemorySchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const CommunicationMemory: Model<CommunicationMemoryDoc> =
  (mongoose.models.CommunicationMemory as Model<CommunicationMemoryDoc>) ??
  mongoose.model<CommunicationMemoryDoc>(
    "CommunicationMemory",
    communicationMemorySchema,
  );
