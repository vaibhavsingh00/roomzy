import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITransaction extends Document {
  userId: Types.ObjectId;
  paymentId?: Types.ObjectId;
  type: "credit" | "debit" | "refund";
  amountPaise: number;
  description: string;
  razorpayPaymentId?: string;
  razorpayRefundId?: string;
  status: "pending" | "completed" | "failed";
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
    type: { type: String, enum: ["credit", "debit", "refund"], required: true },
    amountPaise: { type: Number, required: true },
    description: { type: String, required: true },
    razorpayPaymentId: { type: String },
    razorpayRefundId: { type: String },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Transaction = mongoose.model<ITransaction>("Transaction", transactionSchema);
