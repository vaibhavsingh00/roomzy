import mongoose, { Schema, Document, Types } from "mongoose";

export interface IReport extends Document {
  reporterId: Types.ObjectId;
  targetType: "listing" | "user" | "message";
  targetId: Types.ObjectId;
  reason: string;
  description?: string;
  status: "open" | "reviewed" | "resolved" | "dismissed";
  createdAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    targetType: { type: String, enum: ["listing", "user", "message"], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["open", "reviewed", "resolved", "dismissed"],
      default: "open",
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Report = mongoose.model<IReport>("Report", reportSchema);
