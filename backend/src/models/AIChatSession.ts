import mongoose, { Schema, Document, Types } from "mongoose";

export interface IAIChatMessage {
  sender: "user" | "assistant";
  body: string;
  listings?: Types.ObjectId[];
  roommates?: Types.ObjectId[];
  checklist?: Record<string, any>;
  createdAt: Date;
}

export interface IAIChatSession extends Document {
  userId?: Types.ObjectId;
  sessionId: string; // fallback tracking for guest users
  title: string;
  messages: IAIChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const aiChatMessageSchema = new Schema<IAIChatMessage>({
  sender: { type: String, enum: ["user", "assistant"], required: true },
  body: { type: String, required: true },
  listings: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
  roommates: [{ type: Schema.Types.ObjectId, ref: "User" }],
  checklist: { type: Schema.Types.Map, of: Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

const aiChatSessionSchema = new Schema<IAIChatSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    sessionId: { type: String, required: true, index: true },
    title: { type: String, default: "New Conversation" },
    messages: [aiChatMessageSchema]
  },
  { timestamps: true }
);

export const AIChatSession = mongoose.model<IAIChatSession>("AIChatSession", aiChatSessionSchema);
