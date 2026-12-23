import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", required: true },
    cropName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    district: { type: String, required: true, trim: true },
    harvestDate: { type: Date, required: true },
    totalKg: { type: Number, required: true },
    availableKg: { type: Number, required: true },
    pricePerKg: { type: Number, required: true },
    minOrderKg: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["open", "dispatched", "delivered", "cancelled"],
      default: "open",
    },
    operatorName: { type: String, default: "" },
    operatorEmail: { type: String, lowercase: true, trim: true, default: "" },
    farmName: { type: String, default: "" },
  },
  { timestamps: true }
);

const Batch = mongoose.model("Batch", batchSchema, "batches");
export default Batch;
