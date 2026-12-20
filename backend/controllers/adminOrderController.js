import {
  getAdminOrders,
  getAdminOrderDetails,
} from "../services/order/adminOrderQueryService.js";

import { updateAdminOrderStatus } from "../services/order/adminOrderStatusService.js";

import { reviewReturnRequest } from "../services/order/adminReturnService.js";

import { completeReturnRequest } from "../services/order/adminReturnCompletionService.js";

import { processOrderRefund } from "../services/payment/adminRefundService.js";

// Handle Controller Errors

const handleError = (res, error) => {
  const statusCode = error.statusCode;

  if ([400, 401, 403, 404, 409, 422].includes(statusCode)) {
    return res.status(statusCode).json({
      message: error.message,
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      message: "Order has been modified. Please refresh and try again.",
    });
  }

  console.error("Admin order error:", error);

  return res.status(500).json({
    message: "Internal server error",
  });
};

// Get All Orders

export const getAllOrders = async (req, res) => {
  try {
    const result = await getAdminOrders({
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
      orderStatus: req.query.orderStatus,
      paymentStatus: req.query.paymentStatus,
      paymentMethod: req.query.paymentMethod,
      returnStatus: req.query.returnStatus,
      sort: req.query.sort,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};

// Get Single Order

export const getOrderDetails = async (req, res) => {
  try {
    const order = await getAdminOrderDetails(req.params.orderId);

    return res.status(200).json({
      order,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update Order Status

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, note, paymentReceived } = req.body || {};

    if (!req.admin?._id) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    const result = await updateAdminOrderStatus({
      orderId: req.params.orderId,
      adminId: req.admin._id,
      status,
      note,
      paymentReceived,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};

// Review Customer Return Request

export const reviewOrderReturn = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    if (!req.admin?._id) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    const { status, adminNote } = req.body || {};

    const result = await reviewReturnRequest({
      orderId: req.params.orderId,
      adminId: req.admin._id,
      status,
      adminNote,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};

// Complete Customer Return

export const completeOrderReturn = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    if (!req.admin?._id) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    const { productReceived, restoreStock, note } = req.body ?? {};

    const result = await completeReturnRequest({
      orderId: req.params.orderId,
      adminId: req.admin._id,
      productReceived,
      restoreStock,
      note,
    });

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};

// Process Order Refund

export const processRefund = async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    // Validate Admin Authentication

    if (!req.admin?._id) {
      return res.status(401).json({
        message: "Admin authentication required",
      });
    }

    // Extract Refund Request Details

    const { refundConfirmed, refundMethod, customerConsentConfirmed, note } =
      req.body ?? {};

    // Process Refund

    const result = await processOrderRefund({
      orderId: req.params.orderId,
      adminId: req.admin._id,
      refundConfirmed,
      refundMethod,
      customerConsentConfirmed,
      note,
    });

    // Return Refund Result

    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};
