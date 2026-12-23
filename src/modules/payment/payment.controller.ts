import type { Request, Response, NextFunction } from "express";
import * as paymentService from "./payment.service.js";

export const sslSuccess = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const url = await paymentService.handleSuccess({ ...req.body, ...req.query });
    res.redirect(url);
  } catch (error) {
    next(error);
  }
};

export const sslFail = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const url = await paymentService.handleFailure({ ...req.body, ...req.query }, "FAILED");
    res.redirect(url);
  } catch (error) {
    next(error);
  }
};

export const sslCancel = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const url = await paymentService.handleFailure({ ...req.body, ...req.query }, "CANCELLED");
    res.redirect(url);
  } catch (error) {
    next(error);
  }
};

export const sslIpn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = { ...req.body, ...req.query };
    if (body.status === "VALID") {
      await paymentService.handleSuccess(body);
    } else if (body.status === "CANCELLED") {
      await paymentService.handleFailure(body, "CANCELLED");
    } else {
      await paymentService.handleFailure(body, "FAILED");
    }
    res.status(200).send("IPN OK");
  } catch (error) {
    next(error);
  }
};

export const initPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await paymentService.getOrderById(req.params.orderId as string);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    const url = await paymentService.initPayment(order);
    res.json({ success: true, GatewayPageURL: url });
  } catch (error) {
    next(error);
  }
};

export const getMyPayments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await paymentService.getMyPayments(req.user!.email);
    res.json({ success: true, data: payments });
  } catch (error) {
    next(error);
  }
};

export const getAllPayments = async (_req: Request, res: Response, next: NextFunction) => {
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

export const getAdminAnalytics = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await paymentService.getAdminAnalytics();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
