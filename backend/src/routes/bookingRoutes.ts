import { Router } from "express";
import * as ctrl from "../controllers/bookingController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticate, ctrl.create);
router.get("/mine", authenticate, ctrl.mine);
router.get("/owner", authenticate, requireRole("owner"), ctrl.ownerList);
router.patch("/:id/status", authenticate, requireRole("owner"), ctrl.updateStatus);

export default router;
