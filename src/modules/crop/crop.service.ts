import Crop from "./crop.model.js";
import Batch from "../batch/batch.model.js";

export const getAllCrops = async (activeOnly = false) => {
  const filter = activeOnly ? { isActive: true } : {};
  return Crop.find(filter).sort({ createdAt: -1 });
};

export const getCropById = async (id: string) => {
  return Crop.findById(id);
};

export const createCrop = async (data: any) => {
  return Crop.create(data);
};

export const updateCrop = async (id: string, data: any) => {
  return Crop.findByIdAndUpdate(id, data, { new: true, runValidators: true });
};

export const deleteCrop = async (id: string) => {
  const usedByBatch = await Batch.exists({ cropId: id });
  if (usedByBatch) {
    throw Object.assign(new Error("Crop is used by a batch. Make it inactive instead."), {
      status: 400,
    });
  }
  return Crop.findByIdAndDelete(id);
};
