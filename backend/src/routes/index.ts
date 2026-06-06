import { Router } from "express";
import authRoutes from "./authRoutes.js";
import listingRoutes from "./listingRoutes.js";
import contactUnlockRoutes from "./contactUnlockRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import bookingRoutes from "./bookingRoutes.js";
import reviewRoutes from "./reviewRoutes.js";
import uploadRoutes from "./uploadRoutes.js";
import messageRoutes from "./messageRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import adminRoutes from "./adminRoutes.js";
import analyticsRoutes from "./analyticsRoutes.js";
import adRoutes from "./adRoutes.js";
import remoteRoutes from "./remoteRoutes.js";
import aiRoutes from "./aiRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/listings", listingRoutes);
router.use("/contact-unlocks", contactUnlockRoutes);
router.use("/payments", paymentRoutes);
router.use("/bookings", bookingRoutes);
router.use("/reviews", reviewRoutes);
router.use("/upload", uploadRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/admin", adminRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/ads", adRoutes);
router.use("/remote", remoteRoutes);
router.use("/ai", aiRoutes);

export default router;
