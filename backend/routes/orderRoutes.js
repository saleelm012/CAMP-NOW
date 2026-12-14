import express from "express";

import protect from "../middlewares/authMiddleware.js";

import {
  placeOrder,
  recoverOrder,
  getActiveReservation,
  getPaymentStatus,
} from "../controllers/orderController.js";

import {
  getMyOrders,
  getOrderDetails,
  cancelOrder,
  requestReturn,
} from "../controllers/customerOrderController.js";

import { verifyTestPayment } from "../controllers/testPaymentController.js";

import { recoverTestPaymentController } from "../controllers/testPaymentRecoveryController.js";

import { cancelTestPaymentController } from "../controllers/testPaymentCancellationController.js";

import { downloadInvoice } from "../controllers/invoiceController.js";

const router = express.Router();

// Place Order

router.post("/", protect, placeOrder);

// Get Customer Orders

router.get("/my-orders", protect, getMyOrders);

// Recover Existing Order

router.get("/recovery/:idempotencyKey", protect, recoverOrder);

// Get Active Reservation

router.get("/active-reservation", protect, getActiveReservation);

// Get Specific Order Payment Status

router.get("/:orderId/payment-status", protect, getPaymentStatus);

// Verify Razorpay Test Payment

router.post("/:orderId/test-verify", protect, verifyTestPayment);

// Recover Razorpay Test Payment

router.post("/:orderId/payment/recover", protect, recoverTestPaymentController);

// Cancel Razorpay Test Payment Reservation

router.post("/:orderId/payment/cancel", protect, cancelTestPaymentController);

// Cancel Customer Order

router.post("/:orderId/cancel", protect, cancelOrder);

// Request Customer Order Return

router.post("/:orderId/return", protect, requestReturn);

// Download Customer Order Invoice

router.get("/:orderId/invoice", protect, downloadInvoice);

// Get Single Customer Order Details

router.get("/:orderId", protect, getOrderDetails);

export default router;
