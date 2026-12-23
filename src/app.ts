import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import authTokenRoutes from "./modules/auth/auth.routes.js";
import cropRoutes from "./modules/crop/crop.routes.js";
import batchRoutes from "./modules/batch/batch.routes.js";
import orderRoutes from "./modules/order/order.routes.js";
import paymentRoutes from "./modules/payment/payment.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import operatorRoutes from "./modules/batch/operator.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import { seedDemo } from "./modules/user/seed.js";
import { errorHandler, notFound } from "./middleware/error.js";

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL || "http://localhost:3000",
  "https://krishihaat.vercel.app",
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);

// BetterAuth must be mounted before express.json()
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "KrishiHaat API is running" });
});

app.use("/api/auth-token", authTokenRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/operator", operatorRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api", userRoutes);
app.all("/api/seed", seedDemo);

app.use(notFound);
app.use(errorHandler);

export default app;
