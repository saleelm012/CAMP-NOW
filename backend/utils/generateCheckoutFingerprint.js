import { createHash } from "node:crypto";

// Normalize Checkout Items

const normalizeItems = (items) => {
  return items
    .map((item) => ({
      cartItemId: String(item.cartItemId).toLowerCase(),

      product: String(item.product).toLowerCase(),

      variantId: String(item.variantId).toLowerCase(),

      name: item.name,

      color: item.color,

      size: item.size,

      quantity: item.quantity,

      originalPrice: item.originalPrice,

      discount: item.discount,

      finalPrice: item.finalPrice,

      itemTotal: item.itemTotal,
    }))
    .sort((a, b) => {
      const firstKey = `${a.product}:${a.variantId}`;

      const secondKey = `${b.product}:${b.variantId}`;

      return firstKey.localeCompare(secondKey);
    });
};

// Normalize Delivery Address

const normalizeAddress = (address) => {
  if (!address) return null;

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

// Normalize Checkout Pricing

const normalizePricing = (pricing) => {
  return {
    subtotal: pricing.subtotal,

    discount: pricing.discount,

    shippingCharge: pricing.shippingCharge,

    tax: pricing.tax,

    totalAmount: pricing.totalAmount,

    currency: pricing.currency,
  };
};

// Generate Checkout Fingerprint

export const generateCheckoutFingerprint = ({
  items,
  deliveryAddress,
  pricing,
}) => {
  const checkoutData = {
    version: 2,

    items: normalizeItems(items),

    deliveryAddress: normalizeAddress(deliveryAddress),

    pricing: normalizePricing(pricing),
  };

  return createHash("sha256")
    .update(JSON.stringify(checkoutData))
    .digest("hex");
};
