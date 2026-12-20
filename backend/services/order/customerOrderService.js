import { getPaymentAvailability } from "../../config/sandboxPayment.js";
import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import refundConfig from "../../config/refund.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
} from "../../constants/orderConstants.js";

import { REFUND_METHOD } from "../../constants/refundConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { validateRefundPreference } from "../../validators/refundPreferenceValidator.js";

import { createOrderError } from "./orderValidation.js";

const DEFAULT_LIMIT = 10;

const MAX_LIMIT = 50;

const VALID_ORDER_STATUSES = Object.values(ORDER_STATUS);

// Normalize Positive Integer

const getPositiveInteger = (value, fallback) => {
  if (typeof value !== "string" && typeof value !== "number") {
    return fallback;
  }

  const parsedValue = Number(value);

  return Number.isSafeInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
};

// Normalize Refund Preference

const getRefundPreference = (order) => {
  return {
    method: order.refundPreference?.method ?? null,

    selectedAt: order.refundPreference?.selectedAt ?? null,
  };
};


// Check Wallet Refund Method Eligibility

const getWalletRefundEligibility = ({ order, paymentProviderMode }) => {
  if (
    ![PAYMENT_METHOD.COD, PAYMENT_METHOD.RAZORPAY].includes(
      order.paymentMethod,
    ) ||
    order.paymentStatus !== PAYMENT_STATUS.PAID
  ) {
    return false;
  }

  try {
    validateRefundPreference({
      refundMethod: REFUND_METHOD.WALLET,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      providerMode: paymentProviderMode,
      walletRefundEnabled: refundConfig.walletRefundEnabled,
    });

    return true;
  } catch (error) {
    if ([400, 409].includes(error.statusCode)) {
      return false;
    }

    throw error;
  }
};
// Get Customer Orders

export const getCustomerOrders = async ({
  userId,
  page = 1,
  limit = DEFAULT_LIMIT,
  search = "",
  status = "",
  sort = "latest",
}) => {
  // Normalize Pagination

  const currentPage = getPositiveInteger(page, 1);

  const pageLimit = Math.min(
    getPositiveInteger(limit, DEFAULT_LIMIT),
    MAX_LIMIT,
  );

  // Customer Ownership Filter

  const filter = {
    user: userId,
  };

  // Search By Order ID

  const searchTerm =
    typeof search === "string" ? search.trim().slice(0, 64).toUpperCase() : "";

  if (searchTerm) {
    const escapedSearch = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.orderId = {
      $regex: escapedSearch,
    };
  }

  // Filter By Order Status

  if (VALID_ORDER_STATUSES.includes(status)) {
    filter.orderStatus = status;
  }

  // Sorting

  const sortOption =
    sort === "oldest" ? { createdAt: 1, _id: 1 } : { createdAt: -1, _id: -1 };

  // Count Matching Orders

  const totalOrders = await Order.countDocuments(filter);

  const totalPages = Math.ceil(totalOrders / pageLimit);

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  // Calculate Pagination Offset

  const skip = (safePage - 1) * pageLimit;

  // Retrieve Customer Orders

  const orders = await Order.find(filter)
    .select(
      [
        "_id",
        "orderId",
        "items",
        "pricing",
        "paymentMethod",
        "paymentStatus",
        "refundPreference.method",
        "refundPreference.selectedAt",
        "orderStatus",
        "inventoryStatus",
        "reservationExpiresAt",
        "returnRequest.status",
        "createdAt",
        "deliveredAt",
      ].join(" "),
    )
    .sort(sortOption)
    .skip(skip)
    .limit(pageLimit)
    .lean();

  // Normalize Refund Preference For All Orders

  const normalizedOrders = orders.map((order) => ({
    ...order,
    paymentAvailability: getPaymentAvailability(),

    refundPreference: getRefundPreference(order),
  }));

  // Return Orders And Pagination

  return {
    orders: normalizedOrders,

    pagination: {
      currentPage: safePage,

      totalPages,

      totalOrders,

      limit: pageLimit,
    },
  };
};

// Get Single Customer Order Details

export const getCustomerOrderDetails = async ({ userId, orderId }) => {
  // Validate Order ID

  if (!mongoose.isObjectIdOrHexString(orderId)) {
    throw createOrderError(
      "Invalid order ID",
      400,
      ORDER_ERROR_CODES.INVALID_ORDER_ID,
    );
  }

  // Retrieve Customer's Own Order

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  })
    .select(
      [
        "_id",
        "orderId",
        "items",
        "deliveryAddress",
        "pricing",
        "paymentMethod",
        "paymentStatus",
        "refundPreference.method",
        "refundPreference.selectedAt",
        "orderStatus",
        "inventoryStatus",
        "reservationExpiresAt",
        "cancellation.reason",
        "cancellation.cancelledAt",
        "returnRequest.status",
        "returnRequest.reason",
        "returnRequest.requestedAt",
        "returnRequest.reviewedAt",
        "returnRequest.completedAt",
        "statusHistory.status",
        "statusHistory.changedAt",
        "deliveredAt",
        "createdAt",
        "updatedAt",
      ].join(" "),
    )
    .lean();

  // Handle Missing Order

  if (!order) {
    throw createOrderError(
      "Order not found",
      404,
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
    );
  }

  // Default Payment Provider Mode

  let paymentProviderMode = null;

  // Retrieve Online Payment Provider Details

  if (order.paymentMethod === PAYMENT_METHOD.RAZORPAY) {
    const payments = await Payment.find({
      order: order._id,
      user: userId,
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

  // Determine Wallet Refund Method Eligibility

  const canSelectWalletRefund = getWalletRefundEligibility({
    order,
    paymentProviderMode,
  });

  // Return Order Details And Refund Information

  return {
    ...order,
    paymentAvailability: getPaymentAvailability(),

    paymentProviderMode,

    refundPreference: getRefundPreference(order),

    refundOptions: {
      walletRefundEnabled: refundConfig.walletRefundEnabled === true,

      canSelectWalletRefund,
    },
  };
};
