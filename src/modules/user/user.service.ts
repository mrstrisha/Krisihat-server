import User from "./user.model.js";

export const getUserByEmail = async (email: string) =>
  User.findOne({ email: email.toLowerCase() });

export const updateProfile = async (email: string, data: any) => {
  const allowed: any = {};
  ["name", "image", "phone", "district", "address", "farmName"].forEach((f) => {
    if (data[f] !== undefined) allowed[f] = data[f];
  });
  return User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { $set: allowed },
    { new: true, runValidators: true }
  );
};

export const getAllUsers = async (role?: string) => {
  const filter: any = role && role !== "all" ? { role } : {};
  return User.find(filter).sort({ createdAt: -1 });
};

export const setOperatorVerification = async (id: string, isVerified: boolean) => {
  const user = await User.findByIdAndUpdate(id, { isVerified }, { new: true });
  if (user && user.role !== "operator") {
    throw Object.assign(new Error("Only operators can be verified"), { status: 400 });
  }
  return user;
};
