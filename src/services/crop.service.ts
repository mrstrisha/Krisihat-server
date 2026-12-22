import Crop from "../models/crop.model.js";

export const getAllCrops = async () => {
  const crops = await Crop.find().sort({ createdAt: -1 });
  return crops;
};

export const createCrop = async (data: any) => {
  const crop = await Crop.create(data);
  return crop;
};

export const getCropById = async (id: string) => {
  const crop = await Crop.findById(id);
  return crop;
};

export const updateCrop = async (id: string, data: any) => {
  const crop = await Crop.findByIdAndUpdate(id, data, { new: true });
  return crop;
};

export const deleteCrop = async (id: string) => {
  const crop = await Crop.findByIdAndDelete(id);
  return crop;
};
