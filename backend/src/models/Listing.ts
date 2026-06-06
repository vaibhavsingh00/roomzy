import mongoose, { Schema, Document, Types } from "mongoose";

export interface IListing extends Document {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  roomType: "single" | "double" | "triple" | "shared";
  gender: "male" | "female" | "unisex";
  amenities: string[];
  images: string[];
  address: string;
  city: string;
  state: string;
  pincode: string;
  location: { type: "Point"; coordinates: [number, number] };
  ownerPhone: string;
  ownerWhatsApp: string;
  isActive: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  locality?: string;
  nearLandmark?: string;
  foodIncluded: boolean;
  furnished: boolean;
  ownerVerified: boolean;
  virtualTourVideo?: string;
  virtualTour360Url?: string;
  remoteBookingEnabled: boolean;
  metroDistanceKm?: number;
  officeDistanceKm?: number;
  collegeDistanceKm?: number;
  nearestMetro?: string;
  nearestCollege?: string;
  nearestOffice?: string;
  embedding?: number[];
  embeddingModel?: string;
  embeddingText?: string;
  embeddingUpdatedAt?: Date;
  safetyScore?: number;
  studentFriendly?: boolean;
  totalRooms?: number;
  occupiedRooms?: number;
  availableBeds?: number;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    rent: { type: Number, required: true },
    deposit: { type: Number, default: 0 },
    roomType: {
      type: String,
      enum: ["single", "double", "triple", "shared"],
      required: true,
    },
    gender: { type: String, enum: ["male", "female", "unisex"], required: true },
    amenities: [{ type: String }],
    images: [{ type: String }],
    address: { type: String, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    ownerPhone: { type: String, required: true, select: false },
    ownerWhatsApp: { type: String, required: true, select: false },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    locality: { type: String, index: true },
    nearLandmark: { type: String },
    foodIncluded: { type: Boolean, default: false },
    furnished: { type: Boolean, default: false },
    ownerVerified: { type: Boolean, default: false },
    virtualTourVideo: { type: String },
    virtualTour360Url: { type: String },
    remoteBookingEnabled: { type: Boolean, default: true },
    metroDistanceKm: { type: Number },
    officeDistanceKm: { type: Number },
    collegeDistanceKm: { type: Number },
    nearestMetro: { type: String },
    nearestCollege: { type: String },
    nearestOffice: { type: String },
    embedding: { type: [Number], select: false },
    embeddingModel: { type: String, select: false },
    embeddingText: { type: String, select: false },
    embeddingUpdatedAt: { type: Date, select: false },
    safetyScore: { type: Number, min: 0, max: 10 },
    studentFriendly: { type: Boolean, default: false },
    totalRooms: { type: Number, default: 0 },
    occupiedRooms: { type: Number, default: 0 },
    availableBeds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

listingSchema.index({ location: "2dsphere" });
listingSchema.index({ city: 1, rent: 1 });
listingSchema.index({ city: 1, locality: 1 });
listingSchema.index({ remoteBookingEnabled: 1, virtualTourVideo: 1 });
listingSchema.index({ isFeatured: -1, createdAt: -1 });

export const Listing = mongoose.model<IListing>("Listing", listingSchema);
