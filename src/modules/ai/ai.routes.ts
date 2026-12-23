import { Router } from "express";
import { verifyToken, verifyUser, verifyVerifiedOperator } from "../../middleware/auth.js";
import { askAssistant, writeBatchDescription } from "./ai.controller.js";

const router = Router();

router.post("/assistant", verifyToken, verifyUser, askAssistant);
router.post("/description", verifyToken, verifyVerifiedOperator, writeBatchDescription);

export default router;
