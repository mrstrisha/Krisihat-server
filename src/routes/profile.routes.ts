import { Router } from "express";
import { getProfile, updateProfile, getMyOrders, getMyPayments, mockPay } from "../controllers/profile.controller.js";

const router = Router();
router.get("/me", getProfile);
router.patch("/me", updateProfile);
router.get("/my-orders", getMyOrders);
router.get("/my-payments", getMyPayments);
router.post("/mock-pay/:orderId", mockPay);
export default router;
