import {
  getCustomerOrders,
  getCustomerOrderDetails,
} from "../services/order/customerOrderService.js";

import { cancelCustomerOrder } from "../services/order/orderCancellationService.js";

import { requestCustomerReturn } from "../services/order/orderReturnService.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

// Get Authenticated Customer Orders

export const getMyOrders = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Query Parameters

    const {
      page = 1,
      limit = 10,
      search = "",
      status = "",
      sort = "latest",
    } = req.query;

    // Retrieve Customer Orders

    const result = await getCustomerOrders({
      userId,
      page,
      limit,
      search,
      status,
      sort,
    });

    // Send Response

    return res.status(200).json({
      message: "Orders retrieved successfully",

      orders: result.orders,

      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      message: "Unable to retrieve your orders. Please try again.",
    });
  }
};

// Get Single Customer Order Details

export const getOrderDetails = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Order ID From URL

    const { orderId } = req.params;

    // Retrieve Order Details

    const order = await getCustomerOrderDetails({
      userId,
      orderId,
    });

    // Send Response

    return res.status(200).json({
      message: "Order details retrieved successfully",

      order,
    });
  } catch (error) {
    // Handle Expected Errors

    if (error.statusCode === 400 || error.statusCode === 404) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode,
      });
    }

    // Handle Unexpected Errors

    console.error("Get order details error:", error);

    return res.status(500).json({
      message: "Unable to retrieve order details. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};

// Cancel Customer Order

export const cancelOrder = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Order ID

    const { orderId } = req.params;

    // Get Cancellation Reason and Refund Preference

    const { reason, refundMethod } = req.body || {};

    // Cancel Customer Order

    const result = await cancelCustomerOrder({
      userId,
      orderId,
      reason,
      refundMethod,
    });

    // Send Cancellation Response

    return res.status(200).json({
      message: result.isAlreadyCancelled
        ? "Order is already cancelled"
        : "Order cancelled successfully",

      ...result,
    });
  } catch (error) {
    // Handle Expected Order Errors

    if (
      [400, 401, 403, 404, 409, 503].includes(error.statusCode) &&
      Object.values(ORDER_ERROR_CODES).includes(error.errorCode)
    ) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode,
      });
    }

    // Handle Additional Cancellation Validation Errors

    if (
      [400, 409].includes(error.statusCode) &&
      error.errorCode === undefined
    ) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
      });
    }

    // Handle Concurrent Order Updates

    if (error.name === "VersionError") {
      return res.status(409).json({
        message: "Order status has changed. Please refresh.",

        errorCode: ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
      });
    }

    // Handle Unexpected Errors

    console.error("Cancel customer order error:", error);

    return res.status(500).json({
      message: "Unable to cancel your order. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};

// Request Customer Order Return

export const requestReturn = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Get Authenticated User

    const userId = req.user._id;

    // Get Order ID

    const { orderId } = req.params;

    // Get Return Reason and Refund Preference

    const { reason, refundMethod } = req.body || {};

    // Submit Return Request

    const result = await requestCustomerReturn({
      userId,
      orderId,
      reason,
      refundMethod,
    });

    // Send Success Response

    return res.status(200).json({
      message: "Return request submitted successfully",

      ...result,
    });
  } catch (error) {
    // Handle Expected Errors

    if (
      [400, 401, 403, 404, 409, 503].includes(error.statusCode) &&
      Object.values(ORDER_ERROR_CODES).includes(error.errorCode)
    ) {
      return res.status(error.statusCode).json({
        message: error.message,

        errorCode: error.errorCode,
      });
    }

    // Handle Concurrent Order Updates

    if (error.name === "VersionError") {
      return res.status(409).json({
        message: "Order state has changed. Please refresh and try again.",

        errorCode: ORDER_ERROR_CODES.ORDER_NOT_RETURNABLE,
      });
    }

    // Handle Unexpected Errors

    console.error("Request customer return error:", error);

    return res.status(500).json({
      message: "Unable to submit return request. Please try again.",

      errorCode: ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
    });
  }
};
