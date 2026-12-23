import type { Request, Response, NextFunction } from "express";
import * as batchService from "./batch.service.js";
import Order from "../order/order.model.js";

export const getBatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await batchService.queryBatches(req.query);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getBatchById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = await batchService.getBatchById(req.params.id as string);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

export const createBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = await batchService.createBatch(req.body, req.user!);
    res.status(201).json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

export const updateBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = await batchService.updateBatch(req.params.id as string, req.body, req.user!);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

export const deleteBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await batchService.deleteBatch(req.params.id as string, req.user!);
    if (!deleted) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, message: "Batch deleted" });
  } catch (error) {
    next(error);
  }
};

export const updateBatchStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = await batchService.changeBatchStatus(
      req.params.id as string,
      req.body.status,
      req.user!
    );
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, data: batch });
  } catch (error) {
    next(error);
  }
};

export const getBatchOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = await batchService.getBatchById(req.params.id as string);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    if (batch.operatorEmail !== req.user!.email.toLowerCase()) {
      return res.status(403).json({ success: false, message: "Forbidden: not your batch" });
    }
    const orders = await Order.find({ batchId: batch._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getMyBatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const batches = await batchService.getMyBatches(req.user!.email);
    res.json({ success: true, data: batches });
  } catch (error) {
    next(error);
  }
};

export const getOperatorStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await batchService.getOperatorStats(req.user!.email);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};
