import { Router } from "express";
import { getStats, getMyBatches, getBatchOrders, updateBatchStatus } from "../controllers/operator.controller.js";

const router = Router();
router.get("/stats", getStats);
router.get("/batches", getMyBatches);
router.get("/batches/:id/orders", getBatchOrders);
router.patch("/batches/:id/status", updateBatchStatus);
export default router;
