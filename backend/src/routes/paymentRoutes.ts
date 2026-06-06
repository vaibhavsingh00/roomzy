import { Router } from "express";
import * as ctrl from "../controllers/paymentController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/plans", ctrl.getPlans);
router.post("/webhook", ctrl.webhook);
router.post("/verify", authenticate, ctrl.verifyPayment);
router.get("/history", authenticate, ctrl.paymentHistory);
router.get("/transactions", authenticate, ctrl.transactions);
router.get("/subscriptions", authenticate, ctrl.mySubscriptions);
router.post("/subscriptions/seeker", authenticate, ctrl.createSeekerSub);
router.post("/subscriptions/owner", authenticate, requireRole("owner"), ctrl.createOwnerSub);
router.post("/subscriptions/cancel", authenticate, ctrl.cancelSub);
router.post("/refund", authenticate, requireRole("admin"), ctrl.refund);

export default router;
