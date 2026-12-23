import { Router } from "express";
import { verifyToken, verifyAdmin } from "../../middleware/auth.js";
import {
  getCrops,
  getCropById,
  createCrop,
  updateCrop,
  deleteCrop,
} from "./crop.controller.js";

const router = Router();

router.get("/", getCrops);
router.get("/:id", getCropById);
router.post("/", verifyToken, verifyAdmin, createCrop);
router.patch("/:id", verifyToken, verifyAdmin, updateCrop);
router.put("/:id", verifyToken, verifyAdmin, updateCrop);
router.delete("/:id", verifyToken, verifyAdmin, deleteCrop);

export default router;
