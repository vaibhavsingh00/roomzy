import { Router } from "express";
import * as listingController from "../controllers/listingController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", listingController.searchListings);
router.get("/mine", authenticate, requireRole("owner"), listingController.myListings);
router.get("/:id", listingController.getListing);
router.post("/", authenticate, requireRole("owner"), listingController.createListing);
router.put("/:id", authenticate, requireRole("owner"), listingController.updateListing);
router.delete("/:id", authenticate, requireRole("owner"), listingController.deleteListing);
router.post("/:id/save", authenticate, listingController.toggleSaveListing);

export default router;
