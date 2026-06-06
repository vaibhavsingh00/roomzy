import { Router } from "express";
import * as ctrl from "../controllers/adminController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(authenticate, requireRole("admin"));

router.get("/dashboard", ctrl.dashboard);
router.get("/users", ctrl.listUsers);
router.get("/reports", ctrl.listReports);
router.patch("/reports/:id", ctrl.updateReport);
router.get("/ads", ctrl.manageAds);
router.post("/ads", ctrl.manageAds);
router.patch("/listings/:id/featured", ctrl.toggleListingFeatured);

export default router;
