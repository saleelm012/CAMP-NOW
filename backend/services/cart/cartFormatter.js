// Create Empty Cart Response

export const createEmptyCart = () => ({
  items: [],
  totalItems: 0,
  totalQuantity: 0,
  subtotal: 0,
});

// Format Individual Cart Item

const formatCartItem = (item, productMap) => {
  const product = productMap.get(
    String(item.product),
  );

  // Find Selected Variant

  const variant = product?.variants?.find(
    (variant) =>
      String(variant._id) === String(item.variantId),
  );

  // Check Availability

  const isAvailable = Boolean(
    product && variant && variant.stock > 0,
  );

  const hasEnoughStock =
    isAvailable && variant.stock >= item.quantity;

  // Get Current Pricing

  const pricing = product?.pricing || null;

  // Calculate Item Subtotal

  const itemSubtotal = hasEnoughStock
    ? Number(
        (pricing.finalPrice * item.quantity).toFixed(2),
      )
    : 0;

  // Return Formatted Cart Item

  return {
    _id: item._id,

    productId: item.product,
    variantId: item.variantId,

    name: product?.name || "Unavailable product",

    image:
      variant?.images?.[0]?.url ||
      product?.images?.[0]?.url ||
      null,

    color: variant?.color || null,
    colorCode: variant?.colorCode || null,
    size: variant?.size || null,

    quantity: item.quantity,
    availableStock: variant?.stock || 0,

    pricing,

    isAvailable,
    hasEnoughStock,
    itemSubtotal,
  };
};

// Format Customer Cart

export const formatCart = (
  cartItems,
  pricedProducts,
) => {
  // Create Product Lookup Map

  const productMap = new Map(
    pricedProducts.map((product) => [
      String(product._id),
      product,
    ]),
  );

  // Format Cart Items

  const items = cartItems.map((item) =>
    formatCartItem(item, productMap),
  );

  // Calculate Total Items

  const totalItems = items.length;

  // Calculate Total Quantity

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Calculate Subtotal

  const subtotal = Number(
    items
      .reduce(
        (total, item) => total + item.itemSubtotal,
        0,
      )
      .toFixed(2),
  );

  return {
    items,
    totalItems,
    totalQuantity,
    subtotal,
  };
};