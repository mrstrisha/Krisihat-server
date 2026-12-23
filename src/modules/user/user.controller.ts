import type { Request, Response, NextFunction } from "express";
import * as userService from "./user.service.js";
import * as orderService from "../order/order.service.js";
import * as paymentService from "../payment/payment.service.js";
import * as batchService from "../batch/batch.service.js";

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getUserByEmail(req.user!.email);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.updateProfile(req.user!.email, req.body);
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await orderService.getUserStats(req.user!.email) });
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

export const getMyPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await paymentService.getMyPayments(req.user!.email) });
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await userService.getAllUsers(req.query.role as string) });
  } catch (error) {
    next(error);
  }
};

export const verifyOperator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await userService.setOperatorVerification(
      req.params.id as string,
      !!req.body.isVerified
    );
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const getAdminStats = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.json({ success: true, data: await paymentService.getAdminAnalytics() });
  } catch (error) {
    next(error);
  }
};

export const getAdminBatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await batchService.queryBatches({
      ...req.query,
      status: req.query.status || "all",
      limit: req.query.limit || 50,
    });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getAdminPayments = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [transactions, totalValidRevenue] = await Promise.all([
      paymentService.getAllPayments(),
      paymentService.getTotalValidRevenue(),
    ]);
    res.json({ success: true, data: transactions, totalValidRevenue });
  } catch (error) {
    next(error);
  }
};
