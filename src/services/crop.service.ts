import Crop from "../models/crop.model.js";

export const getAllCrops = async () => {
  return Crop.find().sort({ createdAt: -1 });
};

export const createCrop = async (data: any) => {
  return Crop.create(data);
};

export const getCropById = async (id: string) => {
  return Crop.findById(id);
};

export const updateCrop = async (id: string, data: any) => {
  return Crop.findByIdAndUpdate(id, data, { new: true });
};

export const deleteCrop = async (id: string) => {
  return Crop.findByIdAndDelete(id);
};
