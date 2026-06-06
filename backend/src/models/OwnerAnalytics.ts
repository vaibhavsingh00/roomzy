import mongoose, { Schema, Document, Types } from "mongoose";

export interface IOwnerAnalytics extends Document {
  ownerId: Types.ObjectId;
  date: Date;
  listingViews: number;
  contactUnlockRequests: number;
  bookingsReceived: number;
  revenuePaise: number;
}

const ownerAnalyticsSchema = new Schema<IOwnerAnalytics>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    listingViews: { type: Number, default: 0 },
    contactUnlockRequests: { type: Number, default: 0 },
    bookingsReceived: { type: Number, default: 0 },
    revenuePaise: { type: Number, default: 0 },
  },
  { timestamps: false }
);

ownerAnalyticsSchema.index({ ownerId: 1, date: 1 }, { unique: true });

export const OwnerAnalytics = mongoose.model<IOwnerAnalytics>(
  "OwnerAnalytics",
  ownerAnalyticsSchema
);
