import "dotenv/config";

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import addressRoutes from "./routes/addressRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import customerCategoryRoutes from "./routes/customerCategoryRoutes.js";
import customerProductRoutes from "./routes/customerProductRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";

// Admin Order Routes

import adminOrderRoutes from "./routes/adminOrderRoutes.js";

// Razorpay Webhook Routes

import razorpayWebhookRoutes from "./routes/razorpayWebhookRoutes.js";

// Background Jobs

import { startWebhookRetryJob } from "./jobs/webhookRetryJob.js";

import { startTestPaymentReconciliationJob } from "./jobs/testPaymentReconciliationJob.js";

// Demo Security Middleware

import {
  validateDemoConfig,
  protectDemoAccess,
} from "./middlewares/demoAccessMiddleware.js";

import path from "node:path";
import multer from "multer";

const app = express();

// Reverse Proxy Configuration

if (process.env.TRUST_PROXY === "loopback") {
  app.set("trust proxy", "loopback");
}

// Allowed Origins

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

// Public Health Check

app.get("/", (req, res) => {
  res.status(200).send("Football E-commerce Backend Running!");
});

// Razorpay Webhook Routes

app.use("/api/webhooks/razorpay", razorpayWebhookRoutes);

// Protect Demo API Access

app.use(protectDemoAccess);

// Global Middlewares

app.use(express.json());
app.use(cookieParser());

// Static Uploads

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Authentication Routes

app.use("/api/auth", authRoutes);

// Address Routes

app.use("/api/addresses", addressRoutes);

// Admin Routes

app.use("/api/admin", adminRoutes);

// Category Management Routes

app.use("/api/admin/categories", categoryRoutes);

// Product Management Routes

app.use("/api/admin/products", productRoutes);

// Offer Management Routes

app.use("/api/admin/offers", offerRoutes);

// Admin Order Management Routes

app.use("/api/admin/orders", adminOrderRoutes);

// Customer Category Routes

app.use("/api/categories", customerCategoryRoutes);

// Customer Product Routes

app.use("/api/products", customerProductRoutes);

// Wishlist Management Routes

app.use("/api/wishlist", wishlistRoutes);

// Cart Management Routes

app.use("/api/cart", cartRoutes);

// Checkout Routes

app.use("/api/checkout", checkoutRoutes);

// Order Management Routes

app.use("/api/orders", orderRoutes);

// Wallet Management Routes

app.use("/api/wallet", walletRoutes);

// Global Error Handler

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      const isProductUpload = req.originalUrl.startsWith("/api/admin/products");

      const maxSize = isProductUpload ? 5 : 2;

      return res.status(400).json({
        message: `Image size must not exceed ${maxSize} MB`,
      });
    }

    return res.status(400).json({
      message: "Invalid file upload",
    });
  }

  if (
    err.statusCode === 400 ||
    err.message === "Only JPG, PNG and WEBP images are allowed"
  ) {
    return res.status(400).json({
      message: err.message,
    });
  }

  next(err);
});

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "0.0.0.0";

// Initialize Application

const startServer = async () => {
  try {
    // Validate Demo Configuration

    validateDemoConfig();

    // Connect Database

    await connectDB();

    // Start HTTP Server

    app.listen(PORT, HOST, () => {
      console.log(`Server running on ${HOST}:${PORT}`);

      // Start Background Workers

      startWebhookRetryJob();
      startTestPaymentReconciliationJob();
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);

    process.exit(1);
  }
};

startServer();
