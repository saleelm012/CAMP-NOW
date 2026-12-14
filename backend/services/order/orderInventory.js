import Product from "../../models/Product.js";

import { validateId, validateQuantity } from "../cart/cartValidation.js";

import { createOrderError } from "./orderValidation.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Deduct Single Product Variant Stock

export const deductVariantStock = async (
  productId,
  variantId,
  quantity,
  session,
) => {
  validateId(productId, "product ID");

  validateId(variantId, "variant ID");

  validateQuantity(quantity);

  // Require Active Transaction

  if (!session || !session.inTransaction()) {
    throw createOrderError(
      "Inventory update requires an active transaction",
      500,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Atomic Stock Deduction

  const result = await Product.updateOne(
    {
      _id: productId,

      isPublished: true,

      isDeleted: false,

      variants: {
        $elemMatch: {
          _id: variantId,

          stock: {
            $gte: quantity,
          },
        },
      },
    },
    {
      $inc: {
        "variants.$.stock": -quantity,

        __v: 1,
      },
    },
    {
      session,
    },
  );

  // Validate Stock Update

  if (result.modifiedCount !== 1) {
    throw createOrderError(
      "Product is unavailable or has insufficient stock",
      409,
      ORDER_ERROR_CODES.STOCK_UNAVAILABLE,
    );
  }
};

// Deduct Stock for All Order Items

export const deductOrderStock = async (items, session) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw createOrderError(
      "Order items are required",
      400,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Process Items Sequentially

  for (const item of items) {
    await deductVariantStock(
      item.product,
      item.variantId,
      item.quantity,
      session,
    );
  }
};

// Reserve Stock for Online Payment

export const reserveOrderStock = async (items, session) => {
  await deductOrderStock(items, session);
};

// Release Single Product Variant Stock

export const releaseVariantStock = async (
  productId,
  variantId,
  quantity,
  session,
) => {
  validateId(productId, "product ID");

  validateId(variantId, "variant ID");

  validateQuantity(quantity);

  // Require Active Transaction

  if (!session || !session.inTransaction()) {
    throw createOrderError(
      "Inventory update requires an active transaction",
      500,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Restore Reserved Stock

  const result = await Product.updateOne(
    {
      _id: productId,

      "variants._id": variantId,
    },
    {
      $inc: {
        "variants.$.stock": quantity,

        __v: 1,
      },
    },
    {
      session,
    },
  );

  // Validate Stock Release

  if (result.modifiedCount !== 1) {
    throw createOrderError(
      "Unable to release reserved product stock",
      409,
      ORDER_ERROR_CODES.STOCK_UNAVAILABLE,
    );
  }
};

// Release Stock for All Order Items

export const releaseOrderStock = async (items, session) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw createOrderError(
      "Order items are required",
      400,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  for (const item of items) {
    await releaseVariantStock(
      item.product,
      item.variantId,
      item.quantity,
      session,
    );
  }
};
