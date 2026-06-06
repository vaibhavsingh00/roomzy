import mongoose, { Schema, Document, Types } from "mongoose";

export interface IContactUnlock extends Document {
  userId: Types.ObjectId;
  listingId: Types.ObjectId;
  ownerId: Types.ObjectId;
  source: "free_trial" | "subscription" | "one_time_payment";
  paymentId?: Types.ObjectId;
  unlockedAt: Date;
}

const contactUnlockSchema = new Schema<IContactUnlock>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    listingId: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    source: {
      type: String,
      enum: ["free_trial", "subscription", "one_time_payment"],
      required: true,
    },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    unlockedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

contactUnlockSchema.index({ userId: 1, listingId: 1 }, { unique: true });

export const ContactUnlock = mongoose.model<IContactUnlock>(
  "ContactUnlock",
  contactUnlockSchema
);
