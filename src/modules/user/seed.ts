import type { Request, Response } from "express";
import { auth } from "../../lib/auth.js";
import User from "./user.model.js";
import Crop from "../crop/crop.model.js";
import Batch from "../batch/batch.model.js";
import Order from "../order/order.model.js";
import Payment from "../payment/payment.model.js";

const d = (daysFromNow: number) => {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromNow);
  return dt;
};

type Account = {
  name: string;
  email: string;
  password: string;
  role: "admin" | "operator" | "user";
  isVerified: boolean;
  district: string;
  phone?: string;
  address?: string;
  farmName?: string;
};

const accounts: Account[] = [
  { name: "Demo Admin", email: "admin@krishihaat.com", password: "Admin@123", role: "admin", isVerified: true, district: "Dhaka" },
  { name: "Abdul Karim", email: "operator@krishihaat.com", password: "Operator@123", role: "operator", isVerified: true, district: "Rajshahi", farmName: "Barind Mango Growers", phone: "+8801700000001", address: "Rajshahi" },
  { name: "Rafiqul Islam", email: "rafiq@krishihaat.com", password: "Operator@123", role: "operator", isVerified: true, district: "Pabna", farmName: "Ishwardi Fruit Hub", phone: "+8801700000002", address: "Pabna" },
  { name: "Nasrin Akter", email: "nasrin@krishihaat.com", password: "Operator@123", role: "operator", isVerified: false, district: "Jessore", farmName: "Jessore Agro Cooperative", phone: "+8801700000005", address: "Jessore" },
  { name: "Demo Buyer", email: "buyer@krishihaat.com", password: "Buyer@123", role: "user", isVerified: false, district: "Dhaka", phone: "+8801700000003", address: "Dhanmondi, Dhaka" },
];

const ensureAccount = async (acc: (typeof accounts)[number]) => {
  let user = await User.findOne({ email: acc.email });
  if (!user) {
    try {
      await auth.api.signUpEmail({
        body: {
          name: acc.name,
          email: acc.email,
          password: acc.password,
          role: acc.role,
          phone: acc.phone || "",
          district: acc.district,
          address: acc.address || "",
          farmName: acc.farmName || "",
          isVerified: acc.isVerified,
        } as any,
      });
    } catch {
      // If BetterAuth rejects due to config, create a direct demo user.
      await User.create(acc);
    }
    user = await User.findOne({ email: acc.email });
  }
  await User.updateOne({ email: acc.email }, { $set: acc });
  return User.findOne({ email: acc.email });
};

export const seedDemo = async (req: Request, res: Response) => {
  try {
    const force = req.query.force === "true";
    const cropCount = await Crop.countDocuments();
    if (cropCount > 0 && !force) {
      return res.json({ success: true, message: "Seed skipped: data already exists (use ?force=true to reset)" });
    }

    if (force) {
      await Promise.all([
        Payment.deleteMany({}),
        Order.deleteMany({}),
        Batch.deleteMany({}),
        Crop.deleteMany({}),
      ]);
    }

    for (const acc of accounts) await ensureAccount(acc);

    const crops = await Crop.insertMany([
      { name: "Himsagar Mango", category: "Fruit", season: "May to July", description: "Sweet, fiberless Rajshahi mango", image: "/Frame04.png", isActive: true },
      { name: "Kataribhog Rice", category: "Rice & Grain", season: "Nov to Jan", description: "Aromatic Dinajpur rice", image: "/Frame01.png", isActive: true },
      { name: "Bombai Lychee", category: "Fruit", season: "May to June", description: "Juicy Pabna lychee", image: "/Frame03.png", isActive: true },
      { name: "Sundarbans Honey", category: "Honey & Dairy", season: "Apr to Jun", description: "Raw Sundarbans honey", image: "/Frame02.png", isActive: true },
      { name: "Seasonal Vegetables", category: "Vegetable", season: "Year-round", description: "Fresh mixed vegetables", image: "/Frame02.png", isActive: true },
      { name: "Deshi Katla Fish", category: "Fish", season: "Year-round", description: "River-caught Katla", image: "/Frame01.png", isActive: true },
      { name: "Chinigura Rice", category: "Rice & Grain", season: "Nov to Jan", description: "Fine aromatic rice", image: "/Frame01.png", isActive: true },
      { name: "Green Cardamom", category: "Spice", season: "Aug to Nov", description: "Aromatic hill cardamom", image: "/Frame03.png", isActive: true },
    ]);

    const [cMango, cRice, cLychee, cHoney, cVeg, cFish, cChinigura, cCardamom] = crops;

    const batchSeeds = [
      { crop: cMango!, title: "Rajshahi Himsagar Mango, Early Harvest", district: "Rajshahi", harvestDate: d(20), pricePerKg: 120, totalKg: 2000, availableKg: 850, status: "open", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame04.png" },
      { crop: cRice!, title: "Dinajpur Kataribhog Rice, New Season", district: "Dinajpur", harvestDate: d(35), pricePerKg: 110, totalKg: 1500, availableKg: 1200, status: "open", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame01.png" },
      { crop: cLychee!, title: "Pabna Summer Lychee, Premium Grade", district: "Pabna", harvestDate: d(10), pricePerKg: 180, totalKg: 800, availableKg: 320, status: "open", operator: "rafiq@krishihaat.com", operatorName: "Rafiqul Islam", farmName: "Ishwardi Fruit Hub", image: "/Frame03.png" },
      { crop: cHoney!, title: "Sundarbans Natural Honey, Spring Batch", district: "Satkhira", harvestDate: d(7), pricePerKg: 950, totalKg: 200, availableKg: 95, status: "open", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame02.png" },
      { crop: cVeg!, title: "Jessore Summer Vegetables Mixed Box", district: "Jessore", harvestDate: d(5), pricePerKg: 60, totalKg: 1000, availableKg: 500, status: "open", operator: "rafiq@krishihaat.com", operatorName: "Rafiqul Islam", farmName: "Ishwardi Fruit Hub", image: "/Frame02.png" },
      { crop: cFish!, title: "Bogra Deshi Katla, River Fresh", district: "Bogra", harvestDate: d(12), pricePerKg: 420, totalKg: 300, availableKg: 140, status: "open", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame01.png" },
      { crop: cChinigura!, title: "Cumilla Chinigura Aromatic Rice", district: "Cumilla", harvestDate: d(25), pricePerKg: 145, totalKg: 900, availableKg: 0, status: "open", operator: "rafiq@krishihaat.com", operatorName: "Rafiqul Islam", farmName: "Ishwardi Fruit Hub", image: "/Frame01.png" },
      { crop: cCardamom!, title: "Sylhet Green Cardamom, Hill Harvest", district: "Sylhet", harvestDate: d(18), pricePerKg: 1800, totalKg: 120, availableKg: 45, status: "open", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame03.png" },
      { crop: cMango!, title: "Chapainawabganj Himsagar, Family Pack", district: "Chapainawabganj", harvestDate: d(-4), pricePerKg: 130, totalKg: 600, availableKg: 0, status: "dispatched", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame04.png" },
      { crop: cLychee!, title: "Mymensingh Lychee, Harvest Special", district: "Mymensingh", harvestDate: d(-15), pricePerKg: 170, totalKg: 500, availableKg: 0, status: "delivered", operator: "rafiq@krishihaat.com", operatorName: "Rafiqul Islam", farmName: "Ishwardi Fruit Hub", image: "/Frame03.png" },
      { crop: cHoney!, title: "Khulna Forest Honey, Spring Batch", district: "Khulna", harvestDate: d(-8), pricePerKg: 900, totalKg: 150, availableKg: 0, status: "cancelled", operator: "operator@krishihaat.com", operatorName: "Abdul Karim", farmName: "Barind Mango Growers", image: "/Frame02.png" },
    ];

    const batches = await Batch.insertMany(
      batchSeeds.map((b) => ({
        cropId: b.crop._id,
        cropName: b.crop.name,
        category: b.crop.category,
        title: b.title,
        description: `${b.title} — grown and packed by ${b.farmName} in ${b.district}, Bangladesh.`,
        image: b.image,
        district: b.district,
        harvestDate: b.harvestDate,
        totalKg: b.totalKg,
        availableKg: b.availableKg,
        pricePerKg: b.pricePerKg,
        minOrderKg: b.crop.category === "Honey & Dairy" ? 1 : 5,
        deliveryCharge: 80,
        status: b.status,
        operatorName: b.operatorName,
        operatorEmail: b.operator,
        farmName: b.farmName,
      }))
    );

    type DemoOrder = {
      batch: (typeof batches)[number];
      qty: number;
      status: "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
      paymentStatus: "unpaid" | "paid" | "refund_pending";
      tranId: string;
      method: string;
    };

    const demoOrders: DemoOrder[] = [
      { batch: batches[0]!, qty: 10, status: "confirmed", paymentStatus: "paid", tranId: "KH-SEED-1001", method: "bKash" },
      { batch: batches[3]!, qty: 2, status: "dispatched", paymentStatus: "paid", tranId: "KH-SEED-1002", method: "VISA" },
      { batch: batches[1]!, qty: 15, status: "confirmed", paymentStatus: "paid", tranId: "KH-SEED-1003", method: "Nagad" },
      { batch: batches[8]!, qty: 8, status: "dispatched", paymentStatus: "paid", tranId: "KH-SEED-1004", method: "bKash" },
      { batch: batches[9]!, qty: 6, status: "delivered", paymentStatus: "paid", tranId: "KH-SEED-1005", method: "VISA" },
    ];

    for (const o of demoOrders) {
      const b = o.batch;
      const total = o.qty * b.pricePerKg + b.deliveryCharge;
      const order = await Order.create({
        batchId: b._id,
        batchTitle: b.title,
        cropName: b.cropName,
        image: b.image,
        harvestDate: b.harvestDate,
        operatorEmail: b.operatorEmail,
        farmName: b.farmName,
        buyerName: "Demo Buyer",
        buyerEmail: "buyer@krishihaat.com",
        buyerPhone: "+8801700000003",
        deliveryAddress: "Dhanmondi, Dhaka",
        deliveryDistrict: "Dhaka",
        quantityKg: o.qty,
        pricePerKg: b.pricePerKg,
        deliveryCharge: b.deliveryCharge,
        totalAmount: total,
        status: o.status,
        paymentStatus: o.paymentStatus,
        tranId: o.tranId,
      });
      await Payment.create({
        orderId: order._id,
        batchId: b._id,
        tranId: o.tranId,
        valId: `VAL-${o.tranId}`,
        amount: total,
        currency: "BDT",
        status: "VALID",
        cardType: o.method,
        buyerEmail: "buyer@krishihaat.com",
        operatorEmail: b.operatorEmail,
        cropName: b.cropName,
      });
    }

    res.json({
      success: true,
      message: "Demo data seeded",
      data: { crops: crops.length, batches: batches.length, orders: demoOrders.length },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};
