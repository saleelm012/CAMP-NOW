import express from "express";

import {
  addWishlistItem,
  removeWishlistItem,
  getWishlistItems,
} from "../controllers/wishlistController.js";

import protect from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all wishlist routes
router.use(protect);

// Get Wishlist
router.get("/", getWishlistItems);

// Add Product to Wishlist
router.post("/:productId", addWishlistItem);

// Remove Product from Wishlist
router.delete("/:productId", removeWishlistItem);

export default router;
