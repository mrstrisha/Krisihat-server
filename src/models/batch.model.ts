import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: "Crop" },
    cropName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    district: { type: String, required: true },
    harvestDate: { type: String, required: true },
    pricePerKg: { type: Number, required: true },
    totalKg: { type: Number, required: true },
    availableKg: { type: Number, required: true },
    minOrderKg: { type: Number, default: 1 },
    deliveryCharge: { type: Number, default: 0 },
    farmName: { type: String, default: "" },
    operatorName: { type: String, default: "Demo Operator" },
    operatorEmail: { type: String, default: "operator@krishihaat.com" },
    status: {
      type: String,
      enum: ["open", "dispatched", "delivered", "cancelled"],
      default: "open",
    },
  },
  { timestamps: true }
);

const Batch = mongoose.model("Batch", batchSchema);
export default Batch;
