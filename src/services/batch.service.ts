import Batch from "../models/batch.model.js";

export const getAllBatches = async () => {
  const batches = await Batch.find().sort({ createdAt: -1 });
  return batches;
};

export const getOpenBatches = async () => {
  const batches = await Batch.find({ status: "open" }).sort({ harvestDate: 1 });
  return batches;
};

export const getBatchById = async (id: string) => {
  const batch = await Batch.findById(id);
  return batch;
};

export const createBatch = async (data: any) => {
  // availableKg starts same as totalKg
  const batch = await Batch.create({
    ...data,
    availableKg: data.availableKg ?? data.totalKg,
  });
  return batch;
};

export const updateBatch = async (id: string, data: any) => {
  const batch = await Batch.findByIdAndUpdate(id, data, { new: true });
  return batch;
};

export const deleteBatch = async (id: string) => {
  const batch = await Batch.findByIdAndDelete(id);
  return batch;
};
