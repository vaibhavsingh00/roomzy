import { Router } from "express";
import { Advertisement } from "../models/Advertisement.js";

const router = Router();

router.get("/", async (req, res) => {
  const { slot, city } = req.query;
  const now = new Date();
  const filter: Record<string, unknown> = {
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  };
  if (slot) filter.slot = slot;
  if (city) filter.$or = [{ city }, { city: { $exists: false } }, { city: null }];
  const ads = await Advertisement.find(filter).limit(5);
  res.json({ success: true, ads });
});

export default router;
