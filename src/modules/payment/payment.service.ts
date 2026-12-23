import { createRequire } from "module";
import Order from "../order/order.model.js";
import Batch from "../batch/batch.model.js";
import User from "../user/user.model.js";
import Payment from "./payment.model.js";

const require = createRequire(import.meta.url);
const SSLCommerzPayment = require("sslcommerz-lts");

const getClientUrl = () => process.env.CLIENT_URL || "http://localhost:3000";
const getServerUrl = () => process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;

const getSslcz = () => {
  const storeId = process.env.STORE_ID;
  const storePassword = process.env.STORE_PASSWORD;
  if (!storeId || !storePassword || storeId.startsWith("your_")) {
    throw Object.assign(new Error("SSLCommerz credentials are missing in .env"), { status: 503 });
  }
  return new SSLCommerzPayment(storeId, storePassword, process.env.IS_LIVE === "true");
};

export const initPayment = async (order: any) => {
  const sslcz = getSslcz();
  const server = getServerUrl();
  const customerName = order.buyerName || "KrishiHaat Buyer";
  const city = order.deliveryDistrict || "Dhaka";

  const data = {
    total_amount: order.totalAmount,
    currency: "BDT",
    tran_id: order.tranId,
    success_url: `${server}/api/payments/sslcommerz/success`,
    fail_url: `${server}/api/payments/sslcommerz/fail`,
    cancel_url: `${server}/api/payments/sslcommerz/cancel`,
    ipn_url: `${server}/api/payments/sslcommerz/ipn`,
    shipping_method: "Courier",
    product_name: order.cropName || order.batchTitle,
    product_category: "Agriculture",
    product_profile: "general",
    cus_name: customerName,
    cus_email: order.buyerEmail,
    cus_add1: order.deliveryAddress,
    cus_add2: city,
    cus_city: city,
    cus_state: city,
    cus_postcode: "1000",
    cus_country: "Bangladesh",
    cus_phone: order.buyerPhone,
    cus_fax: order.buyerPhone,
    ship_name: customerName,
    ship_add1: order.deliveryAddress,
    ship_add2: city,
    ship_city: city,
    ship_state: city,
    ship_postcode: "1000",
    ship_country: "Bangladesh",
  };

  const apiResponse = await sslcz.init(data);
  if (!apiResponse?.GatewayPageURL) {
    throw Object.assign(new Error("Could not start SSLCommerz payment"), { status: 502 });
  }
  return apiResponse.GatewayPageURL as string;
};

const savePaymentRecord = async (order: any, status: "VALID" | "FAILED" | "CANCELLED", body: any) => {
  await Payment.findOneAndUpdate(
    { orderId: order._id, tranId: order.tranId },
    {
      orderId: order._id,
      batchId: order.batchId,
      tranId: order.tranId,
      valId: body.val_id || "",
      amount: order.totalAmount,
      currency: "BDT",
      status,
      cardType: body.card_type || "",
      buyerEmail: order.buyerEmail,
      operatorEmail: order.operatorEmail,
      cropName: order.cropName,
    },
    { upsert: true, new: true }
  );
};

export const handleSuccess = async (body: any) => {
  const order = await Order.findOne({ tranId: body.tran_id });
  if (!order) return `${getClientUrl()}/payment/fail?message=order-not-found`;

  if (order.paymentStatus === "paid") {
    return `${getClientUrl()}/payment/success?orderId=${order._id}&tranId=${order.tranId}`;
  }
  if (order.paymentStatus === "refund_pending") {
    return `${getClientUrl()}/payment/success?orderId=${order._id}&tranId=${order.tranId}&refund=pending`;
  }

  if (!body.val_id) {
    await savePaymentRecord(order, "FAILED", body);
    order.status = "failed";
    order.paymentStatus = "unpaid";
    await order.save();
    return `${getClientUrl()}/payment/fail?orderId=${order._id}`;
  }

  try {
    const sslcz = getSslcz();
    const validation = await sslcz.validate({ val_id: body.val_id });

    const amountMatches = Number(validation?.amount) === Number(order.totalAmount);
    const tranMatches = validation?.tran_id === order.tranId;
    const isValid = validation?.status === "VALID" && amountMatches && tranMatches;

    if (!isValid) {
      await savePaymentRecord(order, "FAILED", body);
      order.status = "failed";
      order.paymentStatus = "unpaid";
      await order.save();
      return `${getClientUrl()}/payment/fail?orderId=${order._id}`;
    }

    await savePaymentRecord(order, "VALID", body);

    // Atomic conditional update prevents overselling when two buyers pay for the last kg.
    const updatedBatch = await Batch.findOneAndUpdate(
      {
        _id: order.batchId,
        status: "open",
        availableKg: { $gte: order.quantityKg },
      },
      { $inc: { availableKg: -order.quantityKg } },
      { new: true }
    );

    if (!updatedBatch) {
      order.status = "cancelled";
      order.paymentStatus = "refund_pending";
      await order.save();
      return `${getClientUrl()}/payment/success?orderId=${order._id}&tranId=${order.tranId}&refund=pending`;
    }

    order.status = "confirmed";
    order.paymentStatus = "paid";
    await order.save();

    return `${getClientUrl()}/payment/success?orderId=${order._id}&tranId=${order.tranId}`;
  } catch (error) {
    await savePaymentRecord(order, "FAILED", body);
    order.status = "failed";
    order.paymentStatus = "unpaid";
    await order.save();
    return `${getClientUrl()}/payment/fail?orderId=${order._id}`;
  }
};

export const handleFailure = async (body: any, kind: "FAILED" | "CANCELLED") => {
  const order = await Order.findOne({ tranId: body.tran_id || body.tranId });
  if (order && order.paymentStatus === "unpaid") {
    await savePaymentRecord(order, kind, body);
    order.status = "failed";
    await order.save();
  }
  const page = kind === "CANCELLED" ? "cancel" : "fail";
  return `${getClientUrl()}/payment/${page}${order ? `?orderId=${order._id}` : ""}`;
};

export const getOrderById = async (id: string) => Order.findById(id);

export const getMyPayments = async (email: string) =>
  Payment.find({ buyerEmail: email.toLowerCase() }).sort({ createdAt: -1 });

export const getAllPayments = async () =>
  Payment.find().sort({ createdAt: -1 });

export const getTotalValidRevenue = async () => {
  const agg = await Payment.aggregate([
    { $match: { status: "VALID" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return agg[0]?.total || 0;
};

export const getAdminAnalytics = async () => {
  const [users, operators, pendingOperators, batches, revenueByCategory, monthlyOrders] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "operator" }),
      User.countDocuments({ role: "operator", isVerified: false }),
      Batch.countDocuments(),
      Payment.aggregate([
        { $match: { status: "VALID" } },
        { $group: { _id: "$cropName", revenue: { $sum: "$amount" } } },
        { $sort: { revenue: -1 } },
      ]),
      Order.aggregate([
        { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

  return {
    users,
    operators,
    pendingOperators,
    batches,
    totalRevenue: await getTotalValidRevenue(),
    revenueByCategory,
    monthlyOrders,
  };
};
