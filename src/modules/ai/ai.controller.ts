import type { Request, Response, NextFunction } from "express";
import * as aiService from "./ai.service.js";

export const askAssistant = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) {
      return res.status(400).json({ success: false, message: "Message is required" });
    }
    const answer = await aiService.askAssistant(message);
    res.json({ success: true, data: { answer } });
  } catch (error) {
    next(error);
  }
};

export const writeBatchDescription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const answer = await aiService.writeBatchDescription(req.body);
    res.json({ success: true, data: { answer } });
  } catch (error) {
    next(error);
  }
};
