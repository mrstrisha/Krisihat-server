import { Router } from "express";
import { mockPay } from "../controllers/profile.controller.js";

const router = Router();
router.post("/mock/:orderId", mockPay);
export default router;
