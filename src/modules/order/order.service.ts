import Order from "./order.model.js";
import Batch from "../batch/batch.model.js";
import type { AuthUser } from "../../middleware/auth.js";

function makeTranId() {
  return "KH-" + Date.now() + "-" + Math.floor(Math.random() * 900000 + 100000);
}

export const createOrder = async (data: any, user: AuthUser) => {
  const batch = await Batch.findById(data.batchId);
  if (!batch) throw Object.assign(new Error("Batch not found"), { status: 404 });
  if (batch.status !== "open") throw Object.assign(new Error("Batch is not open"), { status: 400 });
  if (new Date(batch.harvestDate).getTime() < new Date().setHours(0, 0, 0, 0)) {
    throw Object.assign(new Error("Harvest date has passed"), { status: 400 });
  }

  const quantityKg = Number(data.quantityKg);
  if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg || quantityKg > batch.availableKg) {
    throw Object.assign(
      new Error(`Quantity must be a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg`),
      { status: 400 }
    );
  }

  // Total is always calculated on the server.
  const totalAmount = quantityKg * batch.pricePerKg + batch.deliveryCharge;

  return Order.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: data.buyerName || user.email.split("@")[0],
    buyerEmail: user.email.toLowerCase(),
    buyerPhone: data.buyerPhone,
    deliveryAddress: data.deliveryAddress,
    deliveryDistrict: data.deliveryDistrict,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    status: "pending",
    paymentStatus: "unpaid",
    tranId: makeTranId(),
  });
};

export const getMyOrders = async (email: string, status?: string) => {
  const filter: any = { buyerEmail: email.toLowerCase() };
  if (status && status !== "all") filter.status = status;
  return Order.find(filter).sort({ createdAt: -1 });
};

export const getOrderById = async (id: string, email?: string) => {
  const order = await Order.findById(id);
  if (!order) return null;
  if (email && order.buyerEmail !== email.toLowerCase()) return null;
  return order;
};

export const getUserStats = async (email: string) => {
  const buyerEmail = email.toLowerCase();
  const agg = await Order.aggregate([
    { $match: { buyerEmail } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        activeOrders: {
          $sum: { $cond: [{ $in: ["$status", ["confirmed", "dispatched"]] }, 1, 0] },
        },
        totalKgPurchased: { $sum: "$quantityKg" },
        totalSpent: {
          $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalAmount", 0] },
        },
      },
    },
  ]);
  return {
    totalOrders: agg[0]?.totalOrders || 0,
    activeOrders: agg[0]?.activeOrders || 0,
    totalKgPurchased: agg[0]?.totalKgPurchased || 0,
    totalSpent: agg[0]?.totalSpent || 0,
  };
};
