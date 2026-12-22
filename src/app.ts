import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import cropRoutes from "./routes/crop.routes.js";
import batchRoutes from "./routes/batch.routes.js";
import orderRoutes from "./routes/order.routes.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Better Auth handler (must be mounted before express.json())
app.all("/api/auth/*splat", toNodeHandler(auth));

// Parse JSON for the rest of the API
app.use(express.json());

// Health Check Route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "KrishiHaat API is running",
  });
});

// API Routes
app.use("/api/crops", cropRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/orders", orderRoutes);

export default app;
