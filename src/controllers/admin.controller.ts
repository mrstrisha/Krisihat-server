import type { Request, Response } from "express";
import User from "../models/user.model.js";
import Batch from "../models/batch.model.js";
import Order from "../models/order.model.js";
import Transaction from "../models/transaction.model.js";
import Crop from "../models/crop.model.js";

export const getStats = async (_req: Request, res: Response) => {
  const [users, operators, pendingOperators, batches, transactions, revenueAgg] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "operator" }),
    User.countDocuments({ role: "operator", isVerified: false }),
    Batch.countDocuments(),
    Transaction.countDocuments(),
    Transaction.aggregate([
      { $match: { status: "VALID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);
  const totalRevenue = revenueAgg[0]?.total || 0;
  const byCategory = await Batch.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 }, kg: { $sum: "$totalKg" } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data: { users, operators, pendingOperators, batches, transactions, totalRevenue, byCategory } });
};

export const getUsers = async (_req: Request, res: Response) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, data: users });
};

export const verifyUser = async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const user = await User.findByIdAndUpdate(id, { isVerified: !!req.body.isVerified }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, data: user });
};

export const getAllBatches = async (_req: Request, res: Response) => {
  const batches = await Batch.find().sort({ createdAt: -1 });
  res.json({ success: true, data: batches });
};

export const getTransactions = async (_req: Request, res: Response) => {
  const transactions = await Transaction.find().populate("order").sort({ createdAt: -1 });
  const totalValid = await Transaction.aggregate([
    { $match: { status: "VALID" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  res.json({ success: true, data: { transactions, totalValidRevenue: totalValid[0]?.total || 0 } });
};

export const seedDemo = async (req: Request, res: Response) => {
  const force = req.query.force === 'true';
  const cropCount = await Crop.countDocuments();
  if (cropCount > 0 && !force) {
    return res.json({ success: true, message: "Seed skipped: data already exists (use ?force=true to reset demo data)" });
  }
  if (force) {
    await Promise.all([
      Transaction.deleteMany({}),
      Order.deleteMany({}),
      Batch.deleteMany({}),
      Crop.deleteMany({}),
      User.deleteMany({ email: { $in: ["admin@krishihaat.com","operator@krishihaat.com","rafiq@krishihaat.com","buyer@krishihaat.com"] } }),
    ]);
  }

  const d = (daysFromNow: number) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + daysFromNow);
    return dt.toISOString().slice(0,10);
  };

  const crops = await Crop.insertMany([
    { name: "Himsagar Mango", category: "Fruit", season: "May-July", description: "Famous Rajshahi mango", isActive: true },
    { name: "Kataribhog Rice", category: "Rice & Grain", season: "Nov-Jan", description: "Aromatic rice from Dinajpur", isActive: true },
    { name: "Bombai Lychee", category: "Fruit", season: "May-June", description: "Juicy lychee", isActive: true },
    { name: "Sundarbans Honey", category: "Honey & Dairy", season: "Apr-Jun", description: "Raw natural honey", isActive: true },
    { name: "Seasonal Vegetables", category: "Vegetable", season: "Year-round", description: "Mixed seasonal vegetables", isActive: true },
    { name: "Deshi Katla Fish", category: "Fish", season: "Year-round", description: "River fish", isActive: true },
  ]);

  await User.insertMany([
    { name: "Demo Admin", email: "admin@krishihaat.com", role: "admin", district: "Dhaka", isVerified: true },
    { name: "Abdul Karim", email: "operator@krishihaat.com", role: "operator", district: "Rajshahi", farmName: "Barind Mango Growers", phone: "+8801700000001", isVerified: true },
    { name: "Rafiqul Islam", email: "rafiq@krishihaat.com", role: "operator", district: "Pabna", farmName: "Ishwardi Fruit Hub", phone: "+8801700000002", isVerified: false },
    { name: "Demo Buyer", email: "buyer@krishihaat.com", role: "user", district: "Dhaka", phone: "+8801700000003", address: "Dhanmondi, Dhaka" },
  ]);

  const b0 = crops[0]!; const b1 = crops[1]!; const b2 = crops[2]!; const b3 = crops[3]!; const b4 = crops[4]!; const b5 = crops[5]!;
  const batches = await Batch.insertMany([
    { title: "Rajshahi Himsagar Mango, Early Harvest", crop: b0._id, cropName: "Himsagar Mango", category: "Fruit", image: "/Frame04.png", district: "Rajshahi", harvestDate: d(20), pricePerKg: 120, totalKg: 2000, availableKg: 850, minOrderKg: 5, deliveryCharge: 80, farmName: "Barind Mango Growers", operatorName: "Abdul Karim", operatorEmail: "operator@krishihaat.com", status: "open", description: "Sweet, fiberless Himsagar mangoes harvested at peak ripeness and packed directly from the orchard." },
    { title: "Dinajpur Kataribhog Rice, New Season", crop: b1._id, cropName: "Kataribhog Rice", category: "Rice & Grain", image: "/Frame01.png", district: "Dinajpur", harvestDate: d(35), pricePerKg: 110, totalKg: 1500, availableKg: 1200, minOrderKg: 10, deliveryCharge: 100, farmName: "Dinajpur Grain Collective", operatorName: "Shamsul Haque", operatorEmail: "operator@krishihaat.com", status: "open", description: "Aromatic Kataribhog rice grown with natural practices and cleaned before delivery." },
    { title: "Pabna Summer Lychee, Premium Grade", crop: b2._id, cropName: "Bombai Lychee", category: "Fruit", image: "/Frame03.png", district: "Pabna", harvestDate: d(10), pricePerKg: 180, totalKg: 800, availableKg: 320, minOrderKg: 5, deliveryCharge: 90, farmName: "Ishwardi Fruit Hub", operatorName: "Rafiqul Islam", operatorEmail: "rafiq@krishihaat.com", status: "open", description: "Juicy Bombai lychees with careful hand-picking and same-week delivery after harvest." },
    { title: "Sundarbans Natural Honey, Spring Batch", crop: b3._id, cropName: "Sundarbans Honey", category: "Honey & Dairy", image: "/Frame02.png", district: "Satkhira", harvestDate: d(7), pricePerKg: 950, totalKg: 200, availableKg: 95, minOrderKg: 1, deliveryCharge: 70, farmName: "Sundarban Mouals", operatorName: "Mizanur Rahman", operatorEmail: "operator@krishihaat.com", status: "open", description: "Raw, unprocessed Sundarbans honey collected by local mouals with traceable batch info." },
    { title: "Jessore Summer Vegetables Mixed Box", crop: b4._id, cropName: "Seasonal Vegetables", category: "Vegetable", image: "/Frame02.png", district: "Jessore", harvestDate: d(5), pricePerKg: 60, totalKg: 1000, availableKg: 500, minOrderKg: 5, deliveryCharge: 60, farmName: "Jessore Agro Cooperative", operatorName: "Nasrin Akter", operatorEmail: "operator@krishihaat.com", status: "open", description: "A fresh mix of seasonal vegetables grown by local farmers and sorted for city delivery." },
    { title: "Bogra Deshi Katla, River Fresh", crop: b5._id, cropName: "Deshi Katla Fish", category: "Fish", image: "/Frame01.png", district: "Bogra", harvestDate: d(12), pricePerKg: 420, totalKg: 300, availableKg: 140, minOrderKg: 2, deliveryCharge: 120, farmName: "Bogra River Fishers", operatorName: "Habibur Rahman", operatorEmail: "operator@krishihaat.com", status: "open", description: "Freshly harvested river Katla with clean handling and chilled transport after dispatch." },
  ]);

  const bt0 = batches[0]!; const bt1 = batches[1]!; const bt3 = batches[3]!;
  const order1 = await Order.create({ batch: bt0._id, buyerName: "Demo Buyer", buyerEmail: "buyer@krishihaat.com", phone: "+8801700000003", district: "Dhaka", address: "Dhanmondi, Dhaka", quantityKg: 10, pricePerKg: 120, deliveryCharge: 80, totalAmount: 1280, orderStatus: "confirmed", paymentStatus: "paid", tranId: "KH-TRX-DEMO-1001" });
  const order2 = await Order.create({ batch: bt3._id, buyerName: "Demo Buyer", buyerEmail: "buyer@krishihaat.com", phone: "+8801700000003", district: "Dhaka", address: "Dhanmondi, Dhaka", quantityKg: 2, pricePerKg: 950, deliveryCharge: 70, totalAmount: 1970, orderStatus: "dispatched", paymentStatus: "paid", tranId: "KH-TRX-DEMO-1002" });
  const order3 = await Order.create({ batch: bt1._id, buyerName: "Demo Buyer", buyerEmail: "buyer@krishihaat.com", phone: "+8801700000003", district: "Dhaka", address: "Dhanmondi, Dhaka", quantityKg: 20, pricePerKg: 110, deliveryCharge: 100, totalAmount: 2300, orderStatus: "pending", paymentStatus: "unpaid", tranId: "KH-TRX-DEMO-1003" });

  await Transaction.insertMany([
    { order: order1._id, tranId: "KH-TRX-DEMO-1001", buyerEmail: "buyer@krishihaat.com", operatorName: "Abdul Karim", cropName: "Himsagar Mango", amount: 1280, method: "bKash", status: "VALID" },
    { order: order2._id, tranId: "KH-TRX-DEMO-1002", buyerEmail: "buyer@krishihaat.com", operatorName: "Mizanur Rahman", cropName: "Sundarbans Honey", amount: 1970, method: "VISA", status: "VALID" },
    { order: order3._id, tranId: "KH-TRX-DEMO-1003", buyerEmail: "buyer@krishihaat.com", operatorName: "Shamsul Haque", cropName: "Kataribhog Rice", amount: 2300, method: "Nagad", status: "FAILED" },
  ]);

  res.json({ success: true, message: "Demo data seeded", data: { crops: crops.length, batches: batches.length } });
};
