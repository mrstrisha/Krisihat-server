import type { Request, Response } from "express";
import Batch from "../models/batch.model.js";
import Order from "../models/order.model.js";

const DEMO_OPERATOR_EMAIL = "operator@krishihaat.com";

export const getStats = async (_req: Request, res: Response) => {
  const operatorEmail = DEMO_OPERATOR_EMAIL;
  const batches = await Batch.find({ operatorEmail });
  const batchIds = batches.map((b) => b._id);
  const totalBatches = batches.length;
  const openBatches = batches.filter((b) => b.status === "open").length;
  const soldAgg = await Order.aggregate([
    { $match: { batch: { $in: batchIds }, paymentStatus: "paid" } },
    { $group: { _id: null, kg: { $sum: "$quantityKg" }, revenue: { $sum: "$totalAmount" } } },
  ]);
  res.json({
    success: true,
    data: {
      totalBatches,
      openBatches,
      totalKgSold: soldAgg[0]?.kg || 0,
      totalRevenue: soldAgg[0]?.revenue || 0,
    },
  });
};

export const getMyBatches = async (_req: Request, res: Response) => {
  const batches = await Batch.find({ operatorEmail: DEMO_OPERATOR_EMAIL }).sort({ createdAt: -1 });
  res.json({ success: true, data: batches });
};

export const getBatchOrders = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const orders = await Order.find({ batch: id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

export const updateBatchStatus = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const batch = await Batch.findByIdAndUpdate(id, { status: req.body.status }, { new: true });
  if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
  res.json({ success: true, data: batch });
};
