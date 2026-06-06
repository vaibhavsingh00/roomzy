import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { AuthRequest } from "../middleware/auth.js";
import { getOwnerAnalyticsSummary } from "../services/analyticsService.js";
import { OWNER_PLANS } from "../constants/plans.js";
import { getOwnerPlan } from "../services/subscriptionService.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();

router.get("/owner", authenticate, requireRole("owner"), async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new ApiError(404, "User not found");
    const planId = getOwnerPlan(user);
    if (!OWNER_PLANS[planId].analyticsDashboard) {
      throw new ApiError(403, "Analytics requires Platinum plan");
    }
    const data = await getOwnerAnalyticsSummary(req.userId!);
    res.json({ success: true, ...data });
  } catch (e) {
    next(e);
  }
});

export default router;
