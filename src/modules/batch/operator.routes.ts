import { Router } from "express";
import { verifyToken, verifyOperator } from "../../middleware/auth.js";
import { getMyBatches, getOperatorStats, getBatchOrders } from "./batch.controller.js";

const router = Router();

router.get("/stats", verifyToken, verifyOperator, getOperatorStats);
router.get("/batches", verifyToken, verifyOperator, getMyBatches);
router.get("/batches/:id/orders", verifyToken, verifyOperator, getBatchOrders);

export default router;
