import type { Request, Response } from "express";
import * as cropService from "../services/crop.service.js";

export const getCrops = async (req: Request, res: Response) => {
  try {
    const crops = await cropService.getAllCrops();
    res.status(200).json({ success: true, data: crops });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to get crops" });
  }
};

export const createCrop = async (req: Request, res: Response) => {
  try {
    const crop = await cropService.createCrop(req.body);
    res.status(201).json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create crop" });
  }
};

export const getCropById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const crop = await cropService.getCropById(id);
    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found" });
    }
    res.status(200).json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to get crop" });
  }
};

export const updateCrop = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const crop = await cropService.updateCrop(id, req.body);
    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found" });
    }
    res.status(200).json({ success: true, data: crop });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update crop" });
  }
};

export const deleteCrop = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const crop = await cropService.deleteCrop(id);
    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found" });
    }
    res.status(200).json({ success: true, message: "Crop deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete crop" });
  }
};
