import { Router } from "express";
import * as ctrl from "../controllers/contactUnlockController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/status/:listingId", authenticate, ctrl.status);
router.get("/masked/:listingId", ctrl.masked);
router.get("/revealed/:listingId", authenticate, ctrl.revealed);
router.post("/unlock/:listingId", authenticate, ctrl.unlock);

export default router;
