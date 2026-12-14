import mongoose from "mongoose";
import Product from "../../models/Product.js";
import Category from "../../models/Category.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Create Cart Error

export const createCartError = (message, statusCode, errorCode = undefined) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  if (errorCode !== undefined) {
    error.errorCode = errorCode;
  }

  return error;
};

// Validate MongoDB ObjectId

export const validateId = (id, fieldName) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw createCartError(`Invalid ${fieldName}`, 400);
  }
};

// Validate Quantity

export const validateQuantity = (quantity) => {
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw createCartError("Quantity must be a positive integer", 400);
  }
};

// Validate Stock

export const validateStock = (quantity, stock) => {
  validateQuantity(quantity);

  if (quantity > stock) {
    throw createCartError(
      `Only ${stock} units are available in stock`,
      409,
      ORDER_ERROR_CODES.INSUFFICIENT_STOCK,
    );
  }
};

// Validate Product and Variant Availability

export const getAvailableVariant = async (productId, variantId) => {
  validateId(productId, "product ID");
  validateId(variantId, "variant ID");

  // Find Available Product

  const product = await Product.findOne({
    _id: productId,
    isPublished: true,
    isDeleted: false,
  });

  if (!product) {
    throw createCartError("Product is unavailable", 404);
  }

  // Check Category Availability

  const category = await Category.exists({
    _id: product.category,
    isActive: true,
    isDeleted: false,
  });

  if (!category) {
    throw createCartError("Product category is unavailable", 404);
  }

  // Find Selected Variant

  const variant = product.variants.id(variantId);

  if (!variant) {
    throw createCartError("Selected variant is unavailable", 404);
  }

  // Check Stock Availability

  if (variant.stock <= 0) {
    throw createCartError(
      "Selected variant is out of stock",
      409,
      ORDER_ERROR_CODES.INSUFFICIENT_STOCK,
    );
  }

  return { product, variant };
};
