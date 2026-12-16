import express from "express";

import protect from "../middlewares/authMiddleware.js";

import {
  getWalletBalance,
  getWalletHistory,
} from "../controllers/walletController.js";

const router = express.Router();

// Get Wallet Balance

router.get("/", protect, getWalletBalance);

// Get Wallet Transaction History

router.get("/transactions", protect, getWalletHistory);

export default router;
