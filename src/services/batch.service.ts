import Batch from "../models/batch.model.js";

export const getAllBatches = async (query: any = {}) => {
  const filter: any = {};
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.district) filter.district = query.district;
  if (query.crop) filter.cropName = new RegExp(query.crop, "i");
  if (query.search) {
    filter.$or = [
      { title: new RegExp(query.search, "i") },
      { cropName: new RegExp(query.search, "i") },
      { district: new RegExp(query.search, "i") },
      { farmName: new RegExp(query.search, "i") },
    ];
  }
  const sortMap: any = {
    newest: { createdAt: -1 },
    harvest: { harvestDate: 1 },
    priceLow: { pricePerKg: 1 },
    priceHigh: { pricePerKg: -1 },
  };
  const sort = sortMap[query.sort as string] || { createdAt: -1 };
  return Batch.find(filter).sort(sort);
};

export const getOpenBatches = async () => {
  return Batch.find({ status: "open" }).sort({ harvestDate: 1 });
};

export const getBatchById = async (id: string) => {
  return Batch.findById(id);
};

export const createBatch = async (data: any) => {
  return Batch.create({
    ...data,
    availableKg: data.availableKg ?? data.totalKg,
  });
};

export const updateBatch = async (id: string, data: any) => {
  return Batch.findByIdAndUpdate(id, data, { new: true });
};

export const deleteBatch = async (id: string) => {
  return Batch.findByIdAndDelete(id);
};
