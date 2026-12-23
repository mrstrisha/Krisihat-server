import type { Request, Response } from "express";
import Order from "../models/order.model.js";
import Transaction from "../models/transaction.model.js";
import User from "../models/user.model.js";
import * as orderService from "../services/order.service.js";

const DEMO_BUYER_EMAIL = "buyer@krishihaat.com";

export const getProfile = async (_req: Request, res: Response) => {
  let user = await User.findOne({ email: DEMO_BUYER_EMAIL });
  if (!user) {
    user = await User.create({ name: "Demo Buyer", email: DEMO_BUYER_EMAIL, role: "user", district: "Dhaka", address: "Dhanmondi, Dhaka", phone: "+8801700000003" });
  }
  res.json({ success: true, data: user });
};

export const updateProfile = async (req: Request, res: Response) => {
  const allowed = {
    name: req.body.name,
    phone: req.body.phone,
    district: req.body.district,
    address: req.body.address,
    farmName: req.body.farmName,
  };
  const user = await User.findOneAndUpdate({ email: DEMO_BUYER_EMAIL }, { $set: allowed }, { new: true, upsert: true });
  res.json({ success: true, data: user });
};

export const getMyOrders = async (_req: Request, res: Response) => {
  const orders = await Order.find({ buyerEmail: DEMO_BUYER_EMAIL }).populate("batch").sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
};

export const getMyPayments = async (_req: Request, res: Response) => {
  const payments = await Transaction.find({ buyerEmail: DEMO_BUYER_EMAIL }).sort({ createdAt: -1 });
  res.json({ success: true, data: payments });
};

export const mockPay = async (req: Request, res: Response) => {
  const id = req.params.orderId as string;
  const action = (req.body.action || "success") as string;
  try {
    if (action === "cancel") {
      const order = await orderService.markOrderFailed(id, "CANCELLED");
      return res.json({ success: true, data: order, redirect: `/payment/cancel?orderId=${id}` });
    }
    if (action === "fail") {
      const order = await orderService.markOrderFailed(id, "FAILED");
      return res.json({ success: true, data: order, redirect: `/payment/fail?orderId=${id}` });
    }
    const order = await orderService.markOrderPaid(id);
    return res.json({ success: true, data: order, redirect: `/payment/success?orderId=${id}&tranId=${order.tranId}` });
  } catch (e: any) {
    return res.status(400).json({ success: false, message: e.message || "Payment failed" });
  }
};
