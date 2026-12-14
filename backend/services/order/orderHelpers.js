import User from "../../models/User.js";
import Cart from "../../models/Cart.js";

import { createOrderError } from "./orderValidation.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Acquire Customer Order Lock

export const acquireCustomerOrderLock = async (userId, session) => {
  // Ensure Active Transaction

  if (!session?.inTransaction()) {
    throw createOrderError(
      "Order lock requires an active transaction",
      500,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Acquire Transactional Write Lock

  const result = await User.updateOne(
    {
      _id: userId,

      isActive: true,

      role: "user",
    },
    {
      $inc: {
        orderLockVersion: 1,
      },
    },
    {
      session,

      timestamps: false,
    },
  );

  // Validate Customer

  if (result.modifiedCount !== 1) {
    throw createOrderError(
      "Customer account is unavailable",
      403,
      ORDER_ERROR_CODES.CUSTOMER_UNAVAILABLE,
    );
  }
};

// Get Active Customer Snapshot

export const getCustomerSnapshot = async (userId, session) => {
  const user = await User.findOne({
    _id: userId,
    isActive: true,
    role: "user",
  })
    .select("name email phone")
    .session(session)
    .lean();

  if (!user) {
    throw createOrderError(
      "Customer account is unavailable",
      403,
      ORDER_ERROR_CODES.CUSTOMER_UNAVAILABLE,
    );
  }

  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
  };
};

// Clear Purchased Cart

export const clearPurchasedCart = async (userId, session) => {
  const result = await Cart.updateOne(
    {
      user: userId,

      "items.0": {
        $exists: true,
      },
    },
    {
      $set: {
        items: [],
      },

      $inc: {
        __v: 1,
      },
    },
    {
      session,
    },
  );

  if (result.modifiedCount !== 1) {
    throw createOrderError(
      "Cart has changed. Please try again.",
      409,
      ORDER_ERROR_CODES.CART_CHANGED,
    );
  }
};

// Remove Purchased Cart Items

export const removePurchasedCartItems = async (
  userId,
  purchasedItems,
  session,
) => {
  // Ensure Active Transaction

  if (!session?.inTransaction()) {
    throw createOrderError(
      "Cart cleanup requires an active transaction",
      500,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Get Current Cart

  const cart = await Cart.findOne({
    user: userId,
  }).session(session);

  // Cart Already Empty or Removed

  if (!cart || cart.items.length === 0) {
    return;
  }

  // Create Purchased Quantity Map

  const purchasedQuantities = new Map();

  for (const item of purchasedItems) {
    // Preserve Cart Items for Legacy Orders

    if (!item.cartItemId) {
      continue;
    }

    // Create Identity-Based Composite Key

    const key = `${item.cartItemId}:${item.product}:${item.variantId}`;

    const existingQuantity = purchasedQuantities.get(key) || 0;

    purchasedQuantities.set(key, existingQuantity + item.quantity);
  }

  // Update Cart Items

  let hasChanges = false;

  const remainingItems = [];

  for (const item of cart.items) {
    const key = `${item._id}:${item.product}:${item.variantId}`;

    const purchasedQuantity = purchasedQuantities.get(key) || 0;

    // Preserve Unrelated or Newly Added Items

    if (purchasedQuantity === 0) {
      remainingItems.push(item);

      continue;
    }

    // Calculate Remaining Quantity

    const remainingQuantity = Math.max(0, item.quantity - purchasedQuantity);

    hasChanges = true;

    // Preserve Remaining Quantity

    if (remainingQuantity > 0) {
      item.quantity = remainingQuantity;

      remainingItems.push(item);
    }
  }

  // Avoid Unnecessary Database Writes

  if (!hasChanges) {
    return;
  }

  // Save Updated Cart

  cart.items = remainingItems;

  await cart.save({ session });
};
