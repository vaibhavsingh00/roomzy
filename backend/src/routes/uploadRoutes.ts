import { Router } from "express";
import multer from "multer";
import * as ctrl from "../controllers/uploadController.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();

const uploadVideoMulter = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB for video tours
});

router.post("/image", authenticate, requireRole("owner"), upload.single("image"), ctrl.uploadImage);
router.post("/video", authenticate, requireRole("owner"), uploadVideoMulter.single("video"), ctrl.uploadVideo);

export default router;
