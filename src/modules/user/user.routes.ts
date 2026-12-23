import { Router } from "express";
import { verifyToken, verifyUser, verifyAdmin } from "../../middleware/auth.js";
import {
  getMe,
  updateMe,
  getUserStats,
  getMyOrders,
  getMyPayments,
  getUsers,
  verifyOperator,
  getAdminStats,
  getAdminBatches,
  getAdminPayments,
} from "./user.controller.js";

const router = Router();

// Logged-in user (buyer)
router.get("/me", verifyToken, getMe);
router.patch("/me", verifyToken, updateMe);
router.get("/user/stats", verifyToken, verifyUser, getUserStats);
router.get("/user/orders", verifyToken, verifyUser, getMyOrders);
router.get("/user/payments", verifyToken, verifyUser, getMyPayments);

// Admin
router.get("/admin/users", verifyToken, verifyAdmin, getUsers);
router.patch("/admin/users/:id/verify", verifyToken, verifyAdmin, verifyOperator);
router.get("/admin/stats", verifyToken, verifyAdmin, getAdminStats);
router.get("/admin/batches", verifyToken, verifyAdmin, getAdminBatches);
router.get("/admin/payments", verifyToken, verifyAdmin, getAdminPayments);

export default router;
