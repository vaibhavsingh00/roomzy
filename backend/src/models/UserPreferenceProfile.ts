import mongoose, { Schema, Document, Types } from "mongoose";

export interface IUserPreferenceProfile extends Document {
  userId: Types.ObjectId;
  preferredCities: string[];
  maxBudget?: number;
  minBudget?: number;
  prefersFoodIncluded?: boolean;
  prefersFurnished?: boolean;
  prefersQuiet?: boolean;
  prefersNearMetro?: boolean;
  maxMetroDistanceKm?: number;
  preferredLocalities: string[];
  preferredAmenities: string[];
  genderPreference?: "male" | "female" | "unisex";
  searchHistory: { query: string; parsed?: Record<string, unknown>; at: Date }[];
  viewedListingIds: Types.ObjectId[];
  lastActiveAt: Date;
}

const userPreferenceSchema = new Schema<IUserPreferenceProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    preferredCities: [{ type: String }],
    maxBudget: { type: Number },
    minBudget: { type: Number },
    prefersFoodIncluded: { type: Boolean },
    prefersFurnished: { type: Boolean },
    prefersQuiet: { type: Boolean },
    prefersNearMetro: { type: Boolean },
    maxMetroDistanceKm: { type: Number },
    preferredLocalities: [{ type: String }],
    preferredAmenities: [{ type: String }],
    genderPreference: { type: String, enum: ["male", "female", "unisex"] },
    searchHistory: [
      {
        query: String,
        parsed: Schema.Types.Mixed,
        at: { type: Date, default: Date.now },
      },
    ],
    viewedListingIds: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const UserPreferenceProfile = mongoose.model<IUserPreferenceProfile>(
  "UserPreferenceProfile",
  userPreferenceSchema
);
