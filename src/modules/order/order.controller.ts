import type { Request, Response, NextFunction } from "express";
import * as orderService from "./order.service.js";
import * as paymentService from "../payment/payment.service.js";

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.createOrder(req.body, req.user!);
    const gatewayUrl = await paymentService.initPayment(order);
    res.status(201).json({ success: true, data: order, GatewayPageURL: gatewayUrl });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await orderService.getMyOrders(req.user!.email, req.query.status as string);
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.getOrderById(req.params.id as string, req.user!.email);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await orderService.getUserStats(req.user!.email);
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};
