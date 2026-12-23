import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";

export interface AuthUser {
  id: string;
  email: string;
  role: "user" | "operator" | "admin";
  isVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized: missing token" });
    }

    const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "JWT secret is not configured" });
    }

    let payload: { email?: string };
    try {
      payload = jwt.verify(token, secret) as { email?: string };
    } catch {
      return res.status(401).json({ success: false, message: "Unauthorized: invalid token" });
    }

    if (!payload.email) {
      return res.status(401).json({ success: false, message: "Unauthorized: invalid token" });
    }

    const dbUser = await User.findOne({ email: payload.email.toLowerCase() });
    if (!dbUser) {
      return res.status(401).json({ success: false, message: "Unauthorized: user not found" });
    }

    req.user = {
      id: String(dbUser._id),
      email: dbUser.email,
      role: dbUser.role,
      isVerified: dbUser.isVerified,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const verifyUser = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
  if (req.user.role !== "user") {
    return res.status(403).json({ success: false, message: "Forbidden: buyers only" });
  }
  next();
};

export const verifyOperator = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
  if (req.user.role !== "operator") {
    return res.status(403).json({ success: false, message: "Forbidden: operators only" });
  }
  next();
};

export const verifyVerifiedOperator = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
  if (req.user.role !== "operator") {
    return res.status(403).json({ success: false, message: "Forbidden: operators only" });
  }
  if (!req.user.isVerified) {
    return res.status(403).json({ success: false, message: "Forbidden: operator not verified yet" });
  }
  next();
};

export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) return res.status(401).json({ success: false, message: "Unauthorized" });
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Forbidden: admins only" });
  }
  next();
};
