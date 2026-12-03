import express from "express";

import protect from "../middlewares/authMiddleware.js";

import {
  listCustomerProducts,
  getProductDetails,
  listRelatedProducts,
} from "../controllers/customerProductController.js";

const router = express.Router();

// Customer Product Listing

router.get("/", protect, listCustomerProducts);

// Customer Related Products

router.get("/:id/related", protect, listRelatedProducts);

// Customer Product Details

router.get("/:id", protect, getProductDetails);

export default router;
