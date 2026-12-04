import express from "express";
import protect from "../middlewares/authMiddleware.js";

import {
  addToCartController,
  getCartController,
  updateCartQuantityController,
  removeCartItemController,
  clearCartController,
} from "../controllers/cartController.js";

const router = express.Router();

// Protect all cart routes

router.use(protect);

// Get Customer Cart

router.get("/", getCartController);

// Add Product to Cart

router.post("/", addToCartController);

// Update Cart Item Quantity

router.patch("/:cartItemId", updateCartQuantityController);

// Remove Cart Item

router.delete("/:cartItemId", removeCartItemController);

// Clear Customer Cart

router.delete("/", clearCartController);

export default router;
