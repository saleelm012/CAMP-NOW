import Address from "../models/Address.js";

import { getCart } from "./cartService.js";

import {
  validateId,
  validateQuantity,
  validateStock,
} from "./cart/cartValidation.js";

import {
  calculateOrderItemPricing,
  calculateOrderPricing,
} from "../utils/orderPricing.js";

import { generateCheckoutFingerprint } from "../utils/generateCheckoutFingerprint.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

// Create Checkout Error

const createCheckoutError = (
  message,
  statusCode,
  errorCode = ORDER_ERROR_CODES.UNKNOWN_ORDER_ERROR,
) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  error.errorCode = errorCode;

  return error;
};

// Get Validated Delivery Address

export const getCheckoutAddress = async (userId, addressId, session = null) => {
  validateId(userId, "user ID");
  validateId(addressId, "address ID");

  // Find Customer's Address

  const address = await Address.findOne({
    _id: addressId,
    userId,
  })
    .session(session)
    .lean();

  // Validate Address Ownership

  if (!address) {
    throw createCheckoutError(
      "Delivery address not found",
      404,
      ORDER_ERROR_CODES.ADDRESS_NOT_FOUND,
    );
  }

  // Prepare Delivery Address Snapshot

  return {
    fullName: address.fullName,
    phone: address.phone,

    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 || "",
    landmark: address.landmark || "",

    city: address.city,
    state: address.state,
    pincode: address.pincode,
    country: address.country || "India",

    addressType: address.addressType,
  };
};

// Get Checkout Summary

export const getCheckoutSummary = async (
  userId,
  addressId = null,
  session = null,
) => {
  validateId(userId, "user ID");

  // Fetch Latest Customer Cart

  const cart = await getCart(userId, session);

  // Validate Empty Cart

  if (!cart.items.length) {
    throw createCheckoutError(
      "Your cart is empty",
      400,
      ORDER_ERROR_CODES.EMPTY_CART,
    );
  }

  // Track Selected Variants

  const selectedVariants = new Set();

  // Validate and Prepare Order Items

  const items = cart.items.map((item) => {
    validateId(item._id, "cart item ID");
    validateId(item.productId, "product ID");
    validateId(item.variantId, "variant ID");
    validateQuantity(item.quantity);

    // Prevent Duplicate Variants

    const variantKey = `${item.productId}:${item.variantId}`;

    if (selectedVariants.has(variantKey)) {
      throw createCheckoutError(
        "Duplicate cart items found. Please update your cart.",
        409,
        ORDER_ERROR_CODES.CART_CHANGED,
      );
    }

    selectedVariants.add(variantKey);

    // Validate Product Availability

    if (!item.isAvailable) {
      throw createCheckoutError(
        `${item.name} is currently unavailable`,
        409,
        ORDER_ERROR_CODES.PRODUCT_UNAVAILABLE,
      );
    }

    // Validate Stock

    validateStock(item.quantity, item.availableStock);

    // Validate Pricing Availability

    if (!item.pricing) {
      throw createCheckoutError(
        `Pricing is unavailable for ${item.name}`,
        409,
        ORDER_ERROR_CODES.CART_CHANGED,
      );
    }

    // Calculate Order Item Pricing in Paise

    const itemPricing = calculateOrderItemPricing(item.pricing, item.quantity);

    // Prepare Order Item Snapshot

    return {
      cartItemId: item._id,

      product: item.productId,
      variantId: item.variantId,

      name: item.name,
      image: item.image,
      color: item.color,
      size: item.size,

      quantity: item.quantity,

      ...itemPricing,
    };
  });

  // Validate Selected Delivery Address

  const deliveryAddress =
    addressId !== null
      ? await getCheckoutAddress(userId, addressId, session)
      : null;

  // Calculate Final Checkout Pricing

  const pricing = calculateOrderPricing(items);

  // Generate Checkout Fingerprint

  const checkoutFingerprint = deliveryAddress
    ? generateCheckoutFingerprint({
        items,
        deliveryAddress,
        pricing,
      })
    : null;

  // Return Checkout Summary

  return {
    items,

    totalItems: items.length,

    totalQuantity: items.reduce((total, item) => total + item.quantity, 0),

    deliveryAddress,

    pricing,

    checkoutFingerprint,
  };
};
