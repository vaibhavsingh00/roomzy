import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPayment extends Document {
  userId: Types.ObjectId;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySubscriptionId?: string;
  razorpaySignature?: string;
  amountPaise: number;
  currency: string;
  status: "created" | "paid" | "failed" | "refunded";
  purpose:
    | "contact_unlock"
    | "subscription"
    | "booking_advance"
    | "featured_listing"
    | "advertisement";
  referenceId?: Types.ObjectId;
  referenceModel?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String, sparse: true, unique: true },
    razorpaySubscriptionId: { type: String },
    razorpaySignature: { type: String },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created",
    },
    purpose: {
      type: String,
      enum: [
        "contact_unlock",
        "subscription",
        "booking_advance",
        "featured_listing",
        "advertisement",
      ],
      required: true,
    },
    referenceId: { type: Schema.Types.ObjectId },
    referenceModel: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>("Payment", paymentSchema);
