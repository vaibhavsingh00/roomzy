import mongoose, { Schema, Document, Types } from "mongoose";

export type ActivityType =
  | "search"
  | "view_listing"
  | "save_listing"
  | "contact_unlock"
  | "booking";

export interface IUserActivity extends Document {
  userId: Types.ObjectId;
  type: ActivityType;
  listingId?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const activitySchema = new Schema<IUserActivity>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["search", "view_listing", "save_listing", "contact_unlock", "booking"],
      required: true,
    },
    listingId: { type: Schema.Types.ObjectId, ref: "Listing" },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.index({ userId: 1, createdAt: -1 });

export const UserActivity = mongoose.model<IUserActivity>("UserActivity", activitySchema);
