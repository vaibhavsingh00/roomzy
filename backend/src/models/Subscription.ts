import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISubscription extends Document {
  userId: Types.ObjectId;
  type: "seeker" | "owner";
  planId: string;
  razorpaySubscriptionId: string;
  razorpayPlanId: string;
  status: string;
  amountPaise: number;
  currentStart: Date;
  currentEnd: Date;
  cancelledAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["seeker", "owner"], required: true },
    planId: { type: String, required: true },
    razorpaySubscriptionId: { type: String, required: true, unique: true },
    razorpayPlanId: { type: String, required: true },
    status: { type: String, required: true },
    amountPaise: { type: Number, required: true },
    currentStart: { type: Date },
    currentEnd: { type: Date },
    cancelledAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Subscription = mongoose.model<ISubscription>("Subscription", subscriptionSchema);
