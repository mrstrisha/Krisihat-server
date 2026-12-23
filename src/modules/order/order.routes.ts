import { Router } from "express";
import { verifyToken, verifyUser } from "../../middleware/auth.js";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getUserStats,
} from "./order.controller.js";

const router = Router();

router.post("/", verifyToken, verifyUser, createOrder);
router.get("/my", verifyToken, verifyUser, getMyOrders);
router.get("/stats", verifyToken, verifyUser, getUserStats);
router.get("/:id", verifyToken, verifyUser, getOrderById);

export default router;
