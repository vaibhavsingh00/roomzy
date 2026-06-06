import { Router } from "express";
import { Notification } from "../models/Notification.js";
import { authenticate, type AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  const notifications = await Notification.find({ userId: req.userId })
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, notifications });
});

router.patch("/:id/read", authenticate, async (req: AuthRequest, res) => {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { read: true },
    { new: true }
  );
  res.json({ success: true, notification: n });
});

export default router;
