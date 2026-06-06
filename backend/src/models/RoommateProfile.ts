import mongoose, { Schema, Document, Types } from "mongoose";

export type SleepSchedule = "early_sleeper" | "night_owl";
export type CleanlinessLevel = "low" | "medium" | "high";
export type OccupationType = "student" | "professional" | "freelancer";
export type FoodPreference = "vegetarian" | "non_vegetarian" | "vegan";
export type NoisePreference = "quiet" | "moderate" | "social";

export interface IRoommateProfile extends Document {
  userId: Types.ObjectId;
  sleepSchedule: SleepSchedule;
  smoking: boolean;
  drinking: boolean;
  cleanliness: CleanlinessLevel;
  occupation: OccupationType;
  foodPreference: FoodPreference;
  noisePreference: NoisePreference;
  genderPreference?: "male" | "female" | "any";
  monthlyBudget: number;
  preferredCity?: string;
  bio?: string;
  isActive: boolean;
}

const roommateProfileSchema = new Schema<IRoommateProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    sleepSchedule: {
      type: String,
      enum: ["early_sleeper", "night_owl"],
      required: true,
    },
    smoking: { type: Boolean, required: true },
    drinking: { type: Boolean, required: true },
    cleanliness: { type: String, enum: ["low", "medium", "high"], required: true },
    occupation: {
      type: String,
      enum: ["student", "professional", "freelancer"],
      required: true,
    },
    foodPreference: {
      type: String,
      enum: ["vegetarian", "non_vegetarian", "vegan"],
      required: true,
    },
    noisePreference: {
      type: String,
      enum: ["quiet", "moderate", "social"],
      required: true,
    },
    genderPreference: { type: String, enum: ["male", "female", "any"] },
    monthlyBudget: { type: Number, required: true },
    preferredCity: { type: String },
    bio: { type: String, maxlength: 500 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const RoommateProfile = mongoose.model<IRoommateProfile>(
  "RoommateProfile",
  roommateProfileSchema
);
