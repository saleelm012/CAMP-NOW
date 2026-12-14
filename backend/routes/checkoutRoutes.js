import express from "express";

import protect from "../middlewares/authMiddleware.js";

import { getCheckout } from "../controllers/checkoutController.js";

const router = express.Router();

// Get Checkout Summary

router.get("/", protect, getCheckout);

export default router;
