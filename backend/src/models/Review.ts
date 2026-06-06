import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReviewRatings {
  cleanliness: number;
  foodQuality: number;
  safety: number;
  ownerBehaviour: number;
  internetQuality: number;
}

export interface IReview extends Document {
  userId: Types.ObjectId;
  listingId: Types.ObjectId;
  bookingId: Types.ObjectId;
  ratings: IReviewRatings;
  averageScore: number;
  comment?: string;
  ownerReply?: string;
  isReported?: boolean;
  reportReason?: string;
  createdAt: Date;
}

const ratingsSchema = new Schema<IReviewRatings>(
  {
    cleanliness: { type: Number, min: 1, max: 5, required: true },
    foodQuality: { type: Number, min: 1, max: 5, required: true },
    safety: { type: Number, min: 1, max: 5, required: true },
    ownerBehaviour: { type: Number, min: 1, max: 5, required: true },
    internetQuality: { type: Number, min: 1, max: 5, required: true },
  },
  { _id: false }
);

const reviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    listingId: { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: "Booking", required: true, unique: true },
    ratings: { type: ratingsSchema, required: true },
    averageScore: { type: Number, required: true },
    comment: { type: String, maxlength: 2000 },
    ownerReply: { type: String, maxlength: 2000 },
    isReported: { type: Boolean, default: false },
    reportReason: { type: String, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Review = mongoose.model<IReview>("Review", reviewSchema);
