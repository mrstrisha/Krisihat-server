import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    tranId: { type: String, required: true, unique: true },
    buyerEmail: { type: String, default: "" },
    operatorName: { type: String, default: "" },
    cropName: { type: String, default: "" },
    amount: { type: Number, required: true },
    method: { type: String, default: "MockPay" },
    status: { type: String, enum: ["VALID", "FAILED", "CANCELLED", "PENDING"], default: "PENDING" },
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
