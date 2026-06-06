import mongoose, { Schema, Document } from "mongoose";

export interface IAdvertisement extends Document {
  title: string;
  imageUrl: string;
  linkUrl: string;
  slot: "home_banner" | "listing_sidebar" | "search_top";
  city?: string;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  amountPaise: number;
  paymentId?: mongoose.Types.ObjectId;
}

const adSchema = new Schema<IAdvertisement>(
  {
    title: { type: String, required: true },
    imageUrl: { type: String, required: true },
    linkUrl: { type: String, required: true },
    slot: {
      type: String,
      enum: ["home_banner", "listing_sidebar", "search_top"],
      required: true,
    },
    city: { type: String },
    isActive: { type: Boolean, default: false },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    amountPaise: { type: Number, required: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
  },
  { timestamps: true }
);

export const Advertisement = mongoose.model<IAdvertisement>("Advertisement", adSchema);
