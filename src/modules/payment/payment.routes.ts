import { Router } from "express";
import { verifyToken, verifyUser, verifyAdmin } from "../../middleware/auth.js";
import {
  sslSuccess,
  sslFail,
  sslCancel,
  sslIpn,
  initPayment,
  getMyPayments,
  getAllPayments,
  getAdminAnalytics,
} from "./payment.controller.js";

const router = Router();

// SSLCommerz callbacks (public)
router.all("/sslcommerz/success", sslSuccess);
router.all("/sslcommerz/fail", sslFail);
router.all("/sslcommerz/cancel", sslCancel);
router.all("/sslcommerz/ipn", sslIpn);

// Protected
router.post("/init/:orderId", verifyToken, verifyUser, initPayment);
router.get("/my", verifyToken, verifyUser, getMyPayments);
router.get("/admin/all", verifyToken, verifyAdmin, getAllPayments);
router.get("/admin/stats", verifyToken, verifyAdmin, getAdminAnalytics);

export default router;
