import Order from "../models/order.model.js";
import Batch from "../models/batch.model.js";
import Transaction from "../models/transaction.model.js";

function makeTranId() {
  return "KH-TRX-" + Date.now() + "-" + Math.floor(Math.random() * 9000 + 1000);
}

export const getAllOrders = async (query: any = {}) => {
  const filter: any = {};
  if (query.buyerEmail) filter.buyerEmail = query.buyerEmail;
  if (query.batch) filter.batch = query.batch;
  return Order.find(filter).populate("batch").sort({ createdAt: -1 });
};

export const getOrderById = async (id: string) => {
  return Order.findById(id).populate("batch");
};

export const createOrder = async (data: any) => {
  const batch = await Batch.findById(data.batch);
  if (!batch) throw new Error("Batch not found");
  if (batch.status !== "open") throw new Error("Batch is not open for order");
  if (new Date(batch.harvestDate).getTime() < new Date().setHours(0, 0, 0, 0)) {
    throw new Error("Harvest date has passed");
  }

  const quantityKg = Number(data.quantityKg);
  if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg || quantityKg > batch.availableKg) {
    throw new Error(`Invalid quantity. Min ${batch.minOrderKg} kg, max ${batch.availableKg} kg available.`);
  }

  const totalAmount = quantityKg * batch.pricePerKg + batch.deliveryCharge;
  const tranId = makeTranId();

  const order = await Order.create({
    batch: batch._id,
    buyerName: data.buyerName || "Demo Buyer",
    buyerEmail: data.buyerEmail || "buyer@krishihaat.com",
    phone: data.phone,
    district: data.district,
    address: data.address,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    orderStatus: "pending",
    paymentStatus: "unpaid",
    tranId,
  });

  await Transaction.create({
    order: order._id,
    tranId,
    buyerEmail: order.buyerEmail,
    operatorName: batch.operatorName,
    cropName: batch.cropName,
    amount: totalAmount,
    method: "MockPay",
    status: "PENDING",
  });

  return order;
};

export const updateOrderStatus = async (id: string, orderStatus: string) => {
  return Order.findByIdAndUpdate(id, { orderStatus }, { new: true });
};

export const markOrderPaid = async (id: string, tranId?: string) => {
  const order = await Order.findById(id).populate("batch");
  if (!order) throw new Error("Order not found");
  if (order.paymentStatus === "paid") return order;

  const batch: any = order.batch;
  if (batch) {
    if (batch.availableKg < order.quantityKg) throw new Error("Not enough quantity available");
    batch.availableKg = batch.availableKg - order.quantityKg;
    await batch.save();
  }

  order.paymentStatus = "paid";
  order.orderStatus = "confirmed";
  if (tranId) order.tranId = tranId;
  await order.save();

  await Transaction.findOneAndUpdate(
    { order: order._id },
    { status: "VALID", method: "MockPay", tranId: order.tranId, amount: order.totalAmount },
    { upsert: true }
  );
  return order;
};

export const markOrderFailed = async (id: string, status: "FAILED" | "CANCELLED") => {
  const order = await Order.findById(id);
  if (!order) throw new Error("Order not found");
  order.paymentStatus = status === "CANCELLED" ? "cancelled" : "failed";
  order.orderStatus = "cancelled";
  await order.save();
  await Transaction.findOneAndUpdate({ order: order._id }, { status }, { upsert: true });
  return order;
};
