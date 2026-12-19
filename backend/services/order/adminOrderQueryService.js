import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import refundConfig from "../../config/refund.js";

import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "../../config/sandboxPayment.js";

import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  RETURN_STATUS,
} from "../../constants/orderConstants.js";

import { REFUND_METHOD } from "../../constants/refundConstants.js";

import { PAYMENT_PROVIDER_MODE } from "../../constants/paymentGatewayConstants.js";

import { validateRefundConsent } from "../../validators/refundConsentValidator.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createError = (message, statusCode) =>
  Object.assign(new Error(message), { statusCode });

// Normalize Customer Refund Preference

const getRefundPreference = (order) => {
  return {
    method: order.refundPreference?.method ?? null,

    selectedAt: order.refundPreference?.selectedAt ?? null,
  };
};

// Get Admin Refund Options


const getAdminRefundOptions = ({ order, paymentProviderMode }) => {
  const preferredMethod =
    order.refundPreference?.method ?? REFUND_METHOD.ORIGINAL_PAYMENT;

  const walletRefundEnabled = refundConfig.walletRefundEnabled === true;

  let canProcessWalletRefund = false;

  const isEligibleCOD =
    order.paymentMethod === PAYMENT_METHOD.COD &&
    (isSandboxPaymentEnabled() || isDemoWalletEnabled());

  const isEligibleRazorpay =
    order.paymentMethod === PAYMENT_METHOD.RAZORPAY &&
    isSandboxPaymentEnabled() &&
    process.env.PAYMENT_MODE === "test" &&
    paymentProviderMode === PAYMENT_PROVIDER_MODE.TEST;

  const isWalletRefundEligible =
    walletRefundEnabled &&
    (isEligibleCOD || isEligibleRazorpay) &&
    order.paymentStatus === PAYMENT_STATUS.REFUND_PENDING &&
    preferredMethod === REFUND_METHOD.WALLET &&
    (order.orderStatus === ORDER_STATUS.CANCELLED ||
      (order.orderStatus === ORDER_STATUS.RETURNED &&
        order.returnRequest?.status === RETURN_STATUS.COMPLETED));

  if (isWalletRefundEligible) {
    try {
      validateRefundConsent({
        order,
        refundMethod: REFUND_METHOD.WALLET,
      });

      canProcessWalletRefund = true;
    } catch (error) {
      if (error.statusCode !== 409) {
        throw error;
      }
    }
  }

  return {
    preferredMethod,
    walletRefundEnabled,
    canProcessWalletRefund,
  };
};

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
        [
          "orderId",
          "customer",
          "pricing",
          "paymentMethod",
          "paymentStatus",
          "refundPreference.method",
          "refundPreference.selectedAt",
          "orderStatus",
          "inventoryStatus",
          "returnRequest.status",
          "createdAt",
          "deliveredAt",
        ].join(" "),
      )
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(pageLimit)
      .lean(),

    Order.countDocuments(filter),
  ]);

  // Normalize Refund Preference

  const normalizedOrders = orders.map((order) => ({
    ...order,

    refundPreference: getRefundPreference(order),
  }));

  return {
    orders: normalizedOrders,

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

  // Determine Admin Refund Options

  const refundOptions = getAdminRefundOptions({
    order,
    paymentProviderMode,
  });

  // Return Order With Refund Information

  return {
    ...order,

    paymentProviderMode,

    refundPreference: getRefundPreference(order),

    refundOptions,
  };
};
