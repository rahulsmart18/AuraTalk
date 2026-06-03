import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const profileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, required: true, min: 18, max: 120 },
    socialPresence: {
      type: String,
      enum: ["feminine", "masculine", "neutral"],
      default: "neutral",
    },
    partnerGender: { type: String, enum: ["girl", "boy"], default: "girl" },
    conversationStyle: { type: String, default: "Friendly" },
    traits: { type: [String], default: [] },
    communicationLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
    confidenceLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true,
    },
    biggestChallenge: { type: String, default: "", maxlength: 2000 },
    recentSituation: { type: String, default: "", maxlength: 2000 },
    goal: { type: String, default: "", maxlength: 2000 },
  },
  { timestamps: true },
);

export type ProfileDoc = InferSchemaType<typeof profileSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Profile: Model<ProfileDoc> =
  (mongoose.models.Profile as Model<ProfileDoc>) ??
  mongoose.model<ProfileDoc>("Profile", profileSchema);
