import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: "Batch", required: true },
    tranId: { type: String, required: true },
    valId: { type: String, default: "" },
    amount: { type: Number, required: true },
    currency: { type: String, default: "BDT" },
    status: { type: String, enum: ["VALID", "FAILED", "CANCELLED"], required: true },
    cardType: { type: String, default: "" },
    buyerEmail: { type: String, lowercase: true, default: "" },
    operatorEmail: { type: String, lowercase: true, default: "" },
    cropName: { type: String, default: "" },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema, "payments");
export default Payment;
