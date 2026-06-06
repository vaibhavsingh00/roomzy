import { Router } from "express";
import * as ctrl from "../controllers/reviewController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/listing/:listingId", ctrl.byListing);
router.get("/owner", authenticate, ctrl.getOwnerReviews);
router.post("/", authenticate, ctrl.create);
router.post("/:id/reply", authenticate, ctrl.replyToReview);
router.post("/:id/report", authenticate, ctrl.reportReview);

export default router;
