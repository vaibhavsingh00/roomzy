import { Router } from "express";
import { Message } from "../models/Message.js";
import { authenticate } from "../middleware/auth.js";
import { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();

function conversationId(a: string, b: string): string {
  return [a, b].sort().join("_");
}

router.get("/conversations", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const messages = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: req.user!._id }, { receiverId: req.user!._id }],
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$conversationId",
          lastMessage: { $first: "$$ROOT" },
        },
      },
    ]);
    res.json({ success: true, conversations: messages });
  } catch (e) {
    next(e);
  }
});

router.get("/:otherUserId", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const otherId = Array.isArray(req.params.otherUserId)
      ? req.params.otherUserId[0]
      : req.params.otherUserId;
    const convId = conversationId(req.userId!, otherId);
    const messages = await Message.find({ conversationId: convId })
      .sort({ createdAt: 1 })
      .limit(200);
    res.json({ success: true, messages });
  } catch (e) {
    next(e);
  }
});

router.post("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { receiverId, body, listingId } = req.body;
    if (!receiverId || !body) throw new ApiError(400, "receiverId and body required");

    const convId = conversationId(req.userId!, receiverId);
    const message = await Message.create({
      conversationId: convId,
      senderId: req.user!._id,
      receiverId,
      body,
      listingId,
    });
    res.status(201).json({ success: true, message });
  } catch (e) {
    next(e);
  }
});

export default router;
