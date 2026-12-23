import { Router } from "express";
import { verifyToken, verifyOperator, verifyVerifiedOperator } from "../../middleware/auth.js";
import {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  updateBatchStatus,
  getBatchOrders,
} from "./batch.controller.js";

const router = Router();

// Public
router.get("/", getBatches);
router.get("/:id", getBatchById);

// Verified operators
router.post("/", verifyToken, verifyVerifiedOperator, createBatch);
router.patch("/:id", verifyToken, verifyVerifiedOperator, updateBatch);
router.put("/:id", verifyToken, verifyVerifiedOperator, updateBatch);
router.delete("/:id", verifyToken, verifyVerifiedOperator, deleteBatch);
router.patch("/:id/status", verifyToken, verifyVerifiedOperator, updateBatchStatus);
router.get("/:id/orders", verifyToken, verifyOperator, getBatchOrders);

export default router;
