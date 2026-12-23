import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    batch: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true },
    buyerName: { type: String, default: "Demo Buyer" },
    buyerEmail: { type: String, default: "buyer@krishihaat.com" },
    phone: { type: String, required: true },
    district: { type: String, required: true },
    address: { type: String, required: true },
    quantityKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "dispatched", "delivered", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "failed", "cancelled"],
      default: "unpaid",
    },
    tranId: { type: String, default: "" },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
