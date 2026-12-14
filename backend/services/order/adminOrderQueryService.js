import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  RETURN_STATUS,
} from "../../constants/orderConstants.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createError = (message, statusCode) =>
  Object.assign(new Error(message), { statusCode });

// Get All Orders

export const getAdminOrders = async ({
  page = 1,
  limit = 10,
  search = "",
  orderStatus = "",
  paymentStatus = "",
  paymentMethod = "",
  returnStatus = "",
  sort = "latest",
} = {}) => {
  const currentPage = Number(page);
  const pageLimit = Number(limit);

  if (
    !Number.isSafeInteger(currentPage) ||
    currentPage < 1 ||
    !Number.isSafeInteger(pageLimit) ||
    pageLimit < 1 ||
    pageLimit > 100 ||
    !Number.isSafeInteger((currentPage - 1) * pageLimit)
  ) {
    throw createError("Invalid pagination parameters", 400);
  }

  const filter = {};

  // Search

  if (typeof search !== "string" || search.length > 100) {
    throw createError("Invalid search value", 400);
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { orderId: regex },
      { "customer.name": regex },
      { "customer.email": regex },
      { "customer.phone": regex },
    ];
  }

  // Order Status Filter

  if (orderStatus) {
    if (!Object.values(ORDER_STATUS).includes(orderStatus)) {
      throw createError("Invalid order status", 400);
    }

    filter.orderStatus = orderStatus;
  }

  // Payment Status Filter

  if (paymentStatus) {
    if (
      !Object.values(PAYMENT_STATUS).includes(paymentStatus) ||
      paymentStatus === PAYMENT_STATUS.AUTHORIZED
    ) {
      throw createError("Invalid payment status", 400);
    }

    filter.paymentStatus = paymentStatus;
  }

  // Payment Method Filter

  if (paymentMethod) {
    if (!Object.values(PAYMENT_METHOD).includes(paymentMethod)) {
      throw createError("Invalid payment method", 400);
    }

    filter.paymentMethod = paymentMethod;
  }

  // Return Status Filter

  if (returnStatus) {
    if (!Object.values(RETURN_STATUS).includes(returnStatus)) {
      throw createError("Invalid return status", 400);
    }

    filter["returnRequest.status"] = returnStatus;
  }

  // Sorting

  const sortOptions = {
    latest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
  };

  if (!Object.hasOwn(sortOptions, sort)) {
    throw createError("Invalid sort option", 400);
  }

  // Pagination

  const skip = (currentPage - 1) * pageLimit;

  const [orders, totalOrders] = await Promise.all([
    Order.find(filter)
      .select(
        "orderId customer pricing paymentMethod paymentStatus " +
          "orderStatus inventoryStatus returnRequest.status " +
          "createdAt deliveredAt",
      )
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    Order.countDocuments(filter),
  ]);

  return {
    orders,

    pagination: {
      currentPage,
      totalPages: Math.ceil(totalOrders / pageLimit),
      totalOrders,
      limit: pageLimit,
    },
  };
};

// Get Single Order Details

export const getAdminOrderDetails = async (orderId) => {
  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createError("Invalid order ID", 400);
  }

  // Find Order

  const order = await Order.findById(orderId)
    .select("-idempotencyKey -requestHash -__v")
    .lean();

  if (!order) {
    throw createError("Order not found", 404);
  }

  // Default Payment Provider Mode

  let paymentProviderMode = null;

  // Fetch Online Payment Provider Details

  if (order.paymentMethod === PAYMENT_METHOD.RAZORPAY) {
    const payments = await Payment.find({
      order: order._id,
      user: order.user,
      method: PAYMENT_METHOD.RAZORPAY,
      status: order.paymentStatus,
    })
      .select("providerMode -_id")
      .limit(2)
      .lean();

    if (payments.length === 1) {
      paymentProviderMode = payments[0].providerMode ?? null;
    }
  }

  // Return Order With Payment Provider Mode

  return {
    ...order,

    paymentProviderMode,
  };
};