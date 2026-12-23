import { Router } from "express";
import { getStats, getUsers, verifyUser, getAllBatches, getTransactions, seedDemo } from "../controllers/admin.controller.js";

const router = Router();
router.get("/stats", getStats);
router.get("/users", getUsers);
router.patch("/users/:id/verify", verifyUser);
router.get("/batches", getAllBatches);
router.get("/transactions", getTransactions);
router.post("/seed", seedDemo);
router.get("/seed", seedDemo);
export default router;
