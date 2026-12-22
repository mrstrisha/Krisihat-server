import type { Request, Response } from "express";
import * as batchService from "../services/batch.service.js";

export const getBatches = async (req: Request, res: Response) => {
  try {
    const onlyOpen = req.query.open === "true";
    const batches = onlyOpen
      ? await batchService.getOpenBatches()
      : await batchService.getAllBatches();
    res.status(200).json({ success: true, data: batches });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to get batches" });
  }
};

export const getBatchById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const batch = await batchService.getBatchById(id);
    if (!batch) {
      return res.status(404).json({ success: false, message: "Batch not found" });
    }
    res.status(200).json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to get batch" });
  }
};

export const createBatch = async (req: Request, res: Response) => {
  try {
    const batch = await batchService.createBatch(req.body);
    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create batch" });
  }
};

export const updateBatch = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const batch = await batchService.updateBatch(id, req.body);
    if (!batch) {
      return res.status(404).json({ success: false, message: "Batch not found" });
    }
    res.status(200).json({ success: true, data: batch });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update batch" });
  }
};

export const deleteBatch = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const batch = await batchService.deleteBatch(id);
    if (!batch) {
      return res.status(404).json({ success: false, message: "Batch not found" });
    }
    res.status(200).json({ success: true, message: "Batch deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete batch" });
  }
};
