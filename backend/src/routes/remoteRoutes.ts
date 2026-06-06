import { Router } from "express";
import * as ctrl from "../controllers/remoteController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/search", ctrl.remoteSearch);
router.post("/smart-search", ctrl.smartSearch);
router.get("/cities", ctrl.cities);
router.get("/cities/:city", ctrl.cityInsight);
router.post("/compare", ctrl.compare);
router.get("/map", ctrl.mapExplorer);
router.post("/assistant", ctrl.assistant);
router.get("/checklist", ctrl.checklist);
router.post("/recommend", ctrl.recommend);
router.post("/recommend-city", ctrl.recommendCityHandler);

export default router;
