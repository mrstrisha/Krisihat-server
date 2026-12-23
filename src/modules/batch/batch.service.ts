import Batch from "./batch.model.js";
import Crop from "../crop/crop.model.js";
import Order from "../order/order.model.js";
import type { AuthUser } from "../../middleware/auth.js";

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const queryBatches = async (query: Record<string, any>) => {
  const filter: any = {};

  if (query.status && query.status !== "all") {
    filter.status = query.status;
  } else if (!query.status) {
    filter.status = "open";
  }

  if (query.search) {
    const rx = new RegExp(escapeRegex(String(query.search)), "i");
    filter.$or = [{ title: rx }, { cropName: rx }, { district: rx }];
  }
  if (query.category) filter.category = query.category;
  if (query.district) filter.district = query.district;

  const sortMap: Record<string, any> = {
    "price-asc": { pricePerKg: 1 },
    "price-desc": { pricePerKg: -1 },
    "harvest-asc": { harvestDate: 1 },
    newest: { createdAt: -1 },
  };
  const sortBy = sortMap[String(query.sort)] || { harvestDate: 1 };

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 9));

  const [batches, total] = await Promise.all([
    Batch.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit),
    Batch.countDocuments(filter),
  ]);

  return { batches, total, page, totalPages: Math.ceil(total / limit) };
};

export const getBatchById = async (id: string) => Batch.findById(id);

export const getMyBatches = async (email: string) =>
  Batch.find({ operatorEmail: email.toLowerCase() }).sort({ createdAt: -1 });

export const createBatch = async (data: any, user: AuthUser) => {
  const crop = await Crop.findById(data.cropId);
  if (!crop || !crop.isActive) {
    throw Object.assign(new Error("Select an active crop"), { status: 400 });
  }
  if (new Date(data.harvestDate).getTime() < new Date().setHours(0, 0, 0, 0)) {
    throw Object.assign(new Error("Harvest date must be in the future"), { status: 400 });
  }

  const totalKg = Number(data.totalKg);
  const pricePerKg = Number(data.pricePerKg);
  const minOrderKg = Number(data.minOrderKg);
  const deliveryCharge = Number(data.deliveryCharge || 0);
  if (totalKg <= 0 || pricePerKg <= 0 || minOrderKg <= 0 || deliveryCharge < 0) {
    throw Object.assign(new Error("All numbers must be positive"), { status: 400 });
  }

  return Batch.create({
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    title: data.title,
    description: data.description || "",
    image: data.image || crop.image || "",
    district: data.district,
    harvestDate: data.harvestDate,
    totalKg,
    availableKg: totalKg,
    pricePerKg,
    minOrderKg,
    deliveryCharge,
    status: "open",
    operatorName: data.operatorName || "",
    operatorEmail: user.email.toLowerCase(),
    farmName: data.farmName || "",
  });
};

export const updateBatch = async (id: string, data: any, user: AuthUser) => {
  const batch = await Batch.findById(id);
  if (!batch) return null;
  if (batch.operatorEmail !== user.email.toLowerCase()) {
    throw Object.assign(new Error("Forbidden: not your batch"), { status: 403 });
  }
  if (batch.status !== "open") {
    throw Object.assign(new Error("Only open batches can be edited"), { status: 400 });
  }

  const soldKg = batch.totalKg - batch.availableKg;
  let totalKg = batch.totalKg;
  let availableKg = batch.availableKg;

  if (data.totalKg !== undefined) {
    totalKg = Number(data.totalKg);
    if (totalKg < soldKg) {
      throw Object.assign(new Error(`Total kg cannot be lower than ${soldKg} kg already sold`), {
        status: 400,
      });
    }
    availableKg = totalKg - soldKg;
  }

  if (data.cropId && String(data.cropId) !== String(batch.cropId)) {
    const crop = await Crop.findById(data.cropId);
    if (!crop || !crop.isActive) {
      throw Object.assign(new Error("Select an active crop"), { status: 400 });
    }
    batch.cropId = crop._id;
    batch.cropName = crop.name;
    batch.category = crop.category;
  }

  const fields = [
    "title", "description", "image", "district", "harvestDate",
    "pricePerKg", "minOrderKg", "deliveryCharge",
  ];
  fields.forEach((f) => {
    if (data[f] !== undefined) (batch as any)[f] = data[f];
  });
  batch.totalKg = totalKg;
  batch.availableKg = availableKg;

  await batch.save();
  return batch;
};

export const deleteBatch = async (id: string, user: AuthUser) => {
  const batch = await Batch.findById(id);
  if (!batch) return null;
  if (batch.operatorEmail !== user.email.toLowerCase()) {
    throw Object.assign(new Error("Forbidden: not your batch"), { status: 403 });
  }
  const hasConfirmedOrders = await Order.exists({
    batchId: batch._id,
    status: { $in: ["confirmed", "dispatched", "delivered"] },
  });
  if (hasConfirmedOrders) {
    throw Object.assign(new Error("Cannot delete a batch with confirmed orders"), { status: 400 });
  }
  await Batch.findByIdAndDelete(id);
  return true;
};

export const changeBatchStatus = async (id: string, status: string, user: AuthUser) => {
  const batch = await Batch.findById(id);
  if (!batch) return null;
  if (batch.operatorEmail !== user.email.toLowerCase()) {
    throw Object.assign(new Error("Forbidden: not your batch"), { status: 403 });
  }

  if (batch.status === "open" && status === "dispatched") {
    batch.status = "dispatched";
    await Order.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { status: "dispatched" }
    );
  } else if (batch.status === "dispatched" && status === "delivered") {
    batch.status = "delivered";
    await Order.updateMany(
      { batchId: batch._id, status: "dispatched" },
      { status: "delivered" }
    );
  } else if (batch.status === "open" && status === "cancelled") {
    batch.status = "cancelled";
    await Order.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { status: "cancelled", paymentStatus: "refund_pending" }
    );
  } else {
    throw Object.assign(new Error("Invalid status transition"), { status: 400 });
  }

  await batch.save();
  return batch;
};

export const getOperatorStats = async (email: string) => {
  const operatorEmail = email.toLowerCase();
  const [batchAgg, orderAgg, paymentAgg] = await Promise.all([
    Batch.aggregate([
      { $match: { operatorEmail } },
      { $group: { _id: null, totalBatches: { $sum: 1 }, openBatches: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } } } },
    ]),
    Order.aggregate([
      { $match: { operatorEmail, paymentStatus: "paid" } },
      { $group: { _id: null, totalKgSold: { $sum: "$quantityKg" }, orders: { $sum: 1 } } },
    ]),
    Batch.aggregate([
      { $match: { operatorEmail } },
      { $lookup: { from: "payments", localField: "_id", foreignField: "batchId", as: "p" } },
      { $unwind: "$p" },
      { $match: { "p.status": "VALID" } },
      { $group: { _id: null, totalRevenue: { $sum: "$p.amount" } } },
    ]),
  ]);

  return {
    totalBatches: batchAgg[0]?.totalBatches || 0,
    openBatches: batchAgg[0]?.openBatches || 0,
    totalKgSold: orderAgg[0]?.totalKgSold || 0,
    totalRevenue: paymentAgg[0]?.totalRevenue || 0,
  };
};
