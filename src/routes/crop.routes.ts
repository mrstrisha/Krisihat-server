import { Router } from "express";
import {
  getCrops,
  createCrop,
  getCropById,
  updateCrop,
  deleteCrop,
} from "../controllers/crop.controller.js";

const router = Router();

router.get("/", getCrops);
router.post("/", createCrop);
router.get("/:id", getCropById);
router.put("/:id", updateCrop);
router.delete("/:id", deleteCrop);

export default router;
