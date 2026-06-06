import { Router } from "express";
import * as ctrl from "../controllers/aiController.js";
import * as assistantCtrl from "../controllers/aiAssistantController.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { optionalAuthenticate } from "../middleware/optionalAuth.js";

const router = Router();

router.post("/match-rooms", optionalAuthenticate, ctrl.matchRooms);
router.get("/recommendations", authenticate, ctrl.recommendations);
router.post("/generate-description", authenticate, requireRole("owner"), ctrl.generateDescription);

router.post("/roommate-profile", authenticate, ctrl.upsertRoommateProfile);
router.get("/roommate-profile", authenticate, ctrl.getRoommateProfile);
router.get("/roommate-matches", authenticate, ctrl.roommateMatches);
router.get("/roommate-compare/:userId", authenticate, ctrl.roommateCompare);

router.post("/track", authenticate, ctrl.track);
router.post("/reindex", authenticate, requireRole("admin"), ctrl.reindexEmbeddings);

// Roomzy AI Assistant Routes
router.post("/assistant", optionalAuthenticate, assistantCtrl.chatAssistant);
router.get("/assistant/sessions", optionalAuthenticate, assistantCtrl.getSessions);
router.get("/assistant/sessions/:id", optionalAuthenticate, assistantCtrl.getSessionById);
router.delete("/assistant/sessions/:id", optionalAuthenticate, assistantCtrl.deleteSession);

export default router;

