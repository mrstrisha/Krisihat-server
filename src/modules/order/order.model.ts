import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true },
    batchTitle: { type: String, default: "" },
    cropName: { type: String, default: "" },
    image: { type: String, default: "" },
    harvestDate: { type: Date },
    operatorEmail: { type: String, lowercase: true, default: "" },
    farmName: { type: String, default: "" },
    buyerName: { type: String, default: "" },
    buyerEmail: { type: String, required: true, lowercase: true, trim: true },
    buyerPhone: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    deliveryDistrict: { type: String, required: true },
    quantityKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "dispatched", "delivered", "failed", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid", "refund_pending"],
      default: "unpaid",
    },
    tranId: { type: String, required: true },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema, "orders");
export default Order;
