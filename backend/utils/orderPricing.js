// Validate Monetary Amount (Paise)

const validateAmount = (amount, fieldName) => {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error(`Invalid ${fieldName}`);
  }

  return amount;
};

// Convert Rupees to Paise

export const toPaise = (amount) => {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("Invalid monetary amount");
  }

  const paise = Math.round(amount * 100);

  return validateAmount(paise, "paise amount");
};

// Calculate Individual Order Item Pricing

export const calculateOrderItemPricing = (pricing, quantity) => {
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new Error("Invalid item quantity");
  }

  const originalPrice = toPaise(pricing.originalPrice);

  const discount = toPaise(pricing.discountAmount);

  const finalPrice = toPaise(pricing.finalPrice);

  if (discount > originalPrice || originalPrice - discount !== finalPrice) {
    throw new Error("Invalid product pricing");
  }

  const itemTotal = validateAmount(finalPrice * quantity, "item total");

  return {
    originalPrice,
    discount,
    finalPrice,
    itemTotal,
  };
};

// Calculate Complete Order Pricing

export const calculateOrderPricing = (
  items,
  { shippingCharge = 0, tax = 0 } = {},
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Order must contain at least one item");
  }

  validateAmount(shippingCharge, "shipping charge");
  validateAmount(tax, "tax");

  let subtotal = 0;
  let discount = 0;
  let itemsTotal = 0;

  for (const item of items) {
    const {
      originalPrice,
      discount: itemDiscount,
      finalPrice,
      quantity,
      itemTotal,
    } = item;

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error("Invalid item quantity");
    }

    validateAmount(originalPrice, "original price");
    validateAmount(itemDiscount, "item discount");
    validateAmount(finalPrice, "final price");
    validateAmount(itemTotal, "item total");

    if (
      itemDiscount > originalPrice ||
      originalPrice - itemDiscount !== finalPrice ||
      finalPrice * quantity !== itemTotal
    ) {
      throw new Error("Inconsistent order item pricing");
    }

    subtotal = validateAmount(subtotal + originalPrice * quantity, "subtotal");

    discount = validateAmount(
      discount + itemDiscount * quantity,
      "total discount",
    );

    itemsTotal = validateAmount(itemsTotal + itemTotal, "items total");
  }

  if (subtotal - discount !== itemsTotal) {
    throw new Error("Inconsistent order pricing");
  }

  const totalAmount = validateAmount(
    itemsTotal + shippingCharge + tax,
    "total amount",
  );

  return {
    subtotal,
    discount,
    shippingCharge,
    tax,
    totalAmount,
    currency: "INR",
  };
};
