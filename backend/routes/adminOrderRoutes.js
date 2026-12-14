
import express from "express";

import protectAdmin from "../middlewares/adminMiddleware.js";

import {
  getAllOrders,
  getOrderDetails,
  updateOrderStatus,
  reviewOrderReturn,
  completeOrderReturn,
  processRefund,
} from "../controllers/adminOrderController.js";

const router = express.Router();

// Protect All Admin Order Routes

router.use(protectAdmin);

// Get All Orders

router.get("/", getAllOrders);

// Get Single Order Details

router.get("/:orderId", getOrderDetails);

// Update Order Status

router.patch("/:orderId/status", updateOrderStatus);

// Review Customer Return Request

router.patch("/:orderId/return/review", reviewOrderReturn);

// Complete Customer Return

router.patch("/:orderId/return/complete", completeOrderReturn);

// Process Order Refund

router.patch("/:orderId/refund", processRefund);

export default router;
