import mongoose from "mongoose";
import app from "../src/app.js";

// Reuse a single MongoDB connection across warm serverless invocations.
const globalForDb = globalThis as typeof globalThis & {
  __krishihaatDbPromise?: Promise<typeof mongoose>;
};

const connectOnce = () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing in the deployment environment");
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!globalForDb.__krishihaatDbPromise) {
    globalForDb.__krishihaatDbPromise = mongoose.connect(uri).catch((err) => {
      globalForDb.__krishihaatDbPromise = undefined;
      throw err;
    });
  }
  return globalForDb.__krishihaatDbPromise;
};

export default async function handler(req: any, res: any) {
  try {
    await connectOnce();
    return app(req, res);
  } catch (error) {
    console.error("Serverless DB connection failed:", error);
    return res.status(500).json({ success: false, message: "Database connection failed" });
  }
}
