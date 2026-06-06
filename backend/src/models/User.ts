import mongoose, { Schema, Document, Types } from "mongoose";

export type UserRole = "seeker" | "owner" | "admin";

export interface IFreeTrial {
  totalGranted: number;
  used: number;
  remaining: number;
  expiryDate: Date;
}

export interface ISeekerSubscription {
  planId: string | null;
  razorpaySubscriptionId: string | null;
  status: "active" | "cancelled" | "paused" | "expired" | "none";
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  unlocksUsedThisPeriod: number;
}

export interface IOwnerSubscription {
  planId: string;
  razorpaySubscriptionId: string | null;
  status: "active" | "cancelled" | "paused" | "expired" | "none";
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
}

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  isVerified: boolean;
  featuredBadge: boolean;
  freeTrial: IFreeTrial;
  seekerSubscription: ISeekerSubscription;
  ownerSubscription: IOwnerSubscription;
  savedListings: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const freeTrialSchema = new Schema<IFreeTrial>(
  {
    totalGranted: { type: Number, default: 3 },
    used: { type: Number, default: 0 },
    remaining: { type: Number, default: 3 },
    expiryDate: { type: Date, required: true },
  },
  { _id: false }
);

const seekerSubSchema = new Schema<ISeekerSubscription>(
  {
    planId: { type: String, default: null },
    razorpaySubscriptionId: { type: String, default: null },
    status: {
      type: String,
      enum: ["active", "cancelled", "paused", "expired", "none"],
      default: "none",
    },
    currentPeriodStart: { type: Date, default: null },
    currentPeriodEnd: { type: Date, default: null },
    unlocksUsedThisPeriod: { type: Number, default: 0 },
  },
  { _id: false }
);

const ownerSubSchema = new Schema<IOwnerSubscription>(
  {
    planId: { type: String, default: "free" },
    razorpaySubscriptionId: { type: String, default: null },
    status: {
      type: String,
      enum: ["active", "cancelled", "paused", "expired", "none"],
      default: "none",
    },
    currentPeriodStart: { type: Date, default: null },
    currentPeriodEnd: { type: Date, default: null },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    phone: { type: String },
    role: { type: String, enum: ["seeker", "owner", "admin"], default: "seeker" },
    avatar: { type: String },
    isVerified: { type: Boolean, default: false },
    featuredBadge: { type: Boolean, default: false },
    freeTrial: { type: freeTrialSchema, required: true },
    seekerSubscription: { type: seekerSubSchema, default: () => ({}) },
    ownerSubscription: { type: ownerSubSchema, default: () => ({ planId: "free" }) },
    savedListings: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

export const User = mongoose.model<IUser>("User", userSchema);
