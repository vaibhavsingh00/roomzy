import mongoose, { Schema, Document } from "mongoose";

export type LandmarkType =
  | "metro"
  | "college"
  | "it_park"
  | "hospital"
  | "market"
  | "office";

export interface ICityLandmark extends Document {
  city: string;
  name: string;
  type: LandmarkType;
  locality?: string;
  location: { type: "Point"; coordinates: [number, number] };
  searchAliases: string[];
}

const landmarkSchema = new Schema<ICityLandmark>({
  city: { type: String, required: true, index: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ["metro", "college", "it_park", "hospital", "market", "office"],
    required: true,
  },
  locality: { type: String },
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true },
  },
  searchAliases: [{ type: String }],
});

landmarkSchema.index({ location: "2dsphere" });
landmarkSchema.index({ city: 1, type: 1 });

export const CityLandmark = mongoose.model<ICityLandmark>("CityLandmark", landmarkSchema);
