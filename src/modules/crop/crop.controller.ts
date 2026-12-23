import type { Request, Response, NextFunction } from "express";
import * as cropService from "./crop.service.js";

export const getCrops = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const crops = await cropService.getAllCrops(req.query.active === "true");
    res.json({ success: true, data: crops });
  } catch (error) {
    next(error);
  }
};

export const getCropById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const crop = await cropService.getCropById(req.params.id as string);
    if (!crop) return res.status(404).json({ success: false, message: "Crop not found" });
    res.json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

export const createCrop = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const crop = await cropService.createCrop(req.body);
    res.status(201).json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

export const updateCrop = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const crop = await cropService.updateCrop(req.params.id as string, req.body);
    if (!crop) return res.status(404).json({ success: false, message: "Crop not found" });
    res.json({ success: true, data: crop });
  } catch (error) {
    next(error);
  }
};

export const deleteCrop = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await cropService.deleteCrop(req.params.id as string);
    res.json({ success: true, message: "Crop deleted" });
  } catch (error) {
    next(error);
  }
};
