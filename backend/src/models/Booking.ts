import mongoose, { Schema, Document, Types } from "mongoose";
import type { BookingStatus } from "../constants/plans.js";

export interface IBooking extends Document {
  seekerId: Types.ObjectId;
  listingId: Types.ObjectId;
  ownerId: Types.ObjectId;
  type: "visit" | "reserve" | "virtual_visit";
  videoCallLink?: string;
  fromCity?: string;
  relocating: boolean;
  scheduledAt: Date;
  advanceAmountPaise: number;
  commissionPaise: number;
  paymentId?: Types.ObjectId;
  status: BookingStatus;
  notes?: string;
  ownerResponseNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    seekerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listingId: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["visit", "reserve", "virtual_visit"],
      required: true,
    },
    videoCallLink: { type: String },
    fromCity: { type: String },
    relocating: { type: Boolean, default: false },
    scheduledAt: { type: Date, required: true },
    advanceAmountPaise: { type: Number, default: 0 },
    commissionPaise: { type: Number, default: 0 },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected", "cancelled", "completed"],
      default: "pending",
    },
    notes: { type: String },
    ownerResponseNote: { type: String },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>("Booking", bookingSchema);
