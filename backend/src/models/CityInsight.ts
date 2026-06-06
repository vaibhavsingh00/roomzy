import mongoose, { Schema, Document } from "mongoose";

export interface ICityInsight extends Document {
  city: string;
  state: string;
  slug: string;
  avgPgRent: number;
  avgRoomRent: number;
  studentAreas: string[];
  professionalAreas: string[];
  colleges: string[];
  itParks: string[];
  safetyScore: number;
  connectivityScore: number;
  costOfLivingIndex: number;
  metroLines: string[];
  foodScene: string;
  transportGuide: string;
  relocationSummary: string;
}

const cityInsightSchema = new Schema<ICityInsight>(
  {
    city: { type: String, required: true, unique: true, index: true },
    state: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    avgPgRent: { type: Number, required: true },
    avgRoomRent: { type: Number, required: true },
    studentAreas: [{ type: String }],
    professionalAreas: [{ type: String }],
    colleges: [{ type: String }],
    itParks: [{ type: String }],
    safetyScore: { type: Number, min: 0, max: 10, required: true },
    connectivityScore: { type: Number, min: 0, max: 10, required: true },
    costOfLivingIndex: { type: Number, required: true },
    metroLines: [{ type: String }],
    foodScene: { type: String },
    transportGuide: { type: String },
    relocationSummary: { type: String },
  },
  { timestamps: true }
);

export const CityInsight = mongoose.model<ICityInsight>("CityInsight", cityInsightSchema);
