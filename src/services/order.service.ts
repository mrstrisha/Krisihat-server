import Order from "../models/order.model.js";
import Batch from "../models/batch.model.js";

export const getAllOrders = async () => {
  const orders = await Order.find().populate("batch").sort({ createdAt: -1 });
  return orders;
};

export const getOrderById = async (id: string) => {
  const order = await Order.findById(id).populate("batch");
  return order;
};

export const createOrder = async (data: any) => {
  // find batch and calculate total on server
  const batch = await Batch.findById(data.batch);
  if (!batch) {
    throw new Error("Batch not found");
  }

  if (batch.status !== "open") {
    throw new Error("Batch is not open for order");
  }

  const quantityKg = Number(data.quantityKg);
  if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg || quantityKg > batch.availableKg) {
    throw new Error("Invalid quantity");
  }

  const totalAmount = quantityKg * batch.pricePerKg + batch.deliveryCharge;

  const order = await Order.create({
    batch: batch._id,
    buyerName: data.buyerName || "",
    buyerEmail: data.buyerEmail || "",
    phone: data.phone,
    district: data.district,
    address: data.address,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    orderStatus: "pending",
    paymentStatus: "unpaid",
  });

  return order;
};

export const updateOrderStatus = async (id: string, orderStatus: string) => {
  const order = await Order.findByIdAndUpdate(id, { orderStatus }, { new: true });
  return order;
};
