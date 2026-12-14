import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

import { applyPricingToProducts } from "./pricingService.js";
import { removeFromWishlist } from "./wishlistService.js";

import {
  validateId,
  validateQuantity,
  validateStock,
  getAvailableVariant,
} from "./cart/cartValidation.js";

import {
  findCustomerCart,
  findOrCreateCart,
  findCartItem,
  saveCart,
} from "./cart/cartPersistence.js";

import { createEmptyCart, formatCart } from "./cart/cartFormatter.js";

// Add Product to Cart

export const addToCart = async (userId, productId, variantId, quantity = 1) => {
  validateId(userId, "user ID");
  validateQuantity(quantity);

  // Validate Product and Variant

  const { product, variant } = await getAvailableVariant(productId, variantId);

  // Find or Create Customer Cart

  const cart = await findOrCreateCart(userId);

  // Check Existing Cart Item

  const existingItem = cart.items.find(
    (item) =>
      item.product.equals(product._id) && item.variantId.equals(variant._id),
  );

  // Calculate Requested Quantity

  const requestedQuantity = (existingItem?.quantity || 0) + quantity;

  // Validate Stock

  validateStock(requestedQuantity, variant.stock);

  // Update Existing Item or Add New Item

  if (existingItem) {
    existingItem.quantity = requestedQuantity;
  } else {
    cart.items.push({
      product: product._id,
      variantId: variant._id,
      quantity,
    });
  }

  // Save Cart

  const savedCart = await saveCart(cart);

  // Remove Product from Wishlist

  try {
    await removeFromWishlist(userId, product._id);
  } catch (error) {
    console.error("Failed to remove product from wishlist:", error.message);
  }

  // Return Saved Cart

  return savedCart;
};

// Get Customer Cart

export const getCart = async (userId, session = null) => {
  validateId(userId, "user ID");

  const cart = await Cart.findOne({
    user: userId,
  })
    .session(session)
    .lean();

  // Return Empty Cart

  if (!cart || cart.items.length === 0) {
    return createEmptyCart();
  }

  // Get Unique Product IDs

  const productIds = [
    ...new Set(cart.items.map((item) => String(item.product))),
  ];

  // Fetch Available Products

  const products = await Product.find({
    _id: { $in: productIds },
    isPublished: true,
    isDeleted: false,
  })
    .session(session)
    .select("name price category images variants")
    .populate({
      path: "category",
      match: {
        isActive: true,
        isDeleted: false,
      },
      select: "name",
      options: {
        session,
      },
    })
    .lean();

  // Filter Available Categories

  const availableProducts = products.filter((product) =>
    Boolean(product.category),
  );

  // Apply Current Offers and Pricing

  const pricedProducts = await applyPricingToProducts(
    availableProducts,
    session,
  );

  // Return Formatted Cart

  return formatCart(cart.items, pricedProducts);
};

// Update Cart Item Quantity

export const updateCartQuantity = async (userId, cartItemId, quantity) => {
  validateQuantity(quantity);

  // Find Customer Cart Item

  const { cart, item } = await findCartItem(userId, cartItemId);

  // Validate Product and Variant

  const { variant } = await getAvailableVariant(item.product, item.variantId);

  // Validate Requested Quantity

  validateStock(quantity, variant.stock);

  // Update Quantity

  item.quantity = quantity;

  // Save Cart

  return await saveCart(cart);
};

// Remove Cart Item

export const removeCartItem = async (userId, cartItemId) => {
  // Find Customer Cart Item

  const { cart, item } = await findCartItem(userId, cartItemId);

  // Remove Cart Item

  item.deleteOne();

  // Save Updated Cart

  return await saveCart(cart);
};

// Clear Customer Cart

export const clearCart = async (userId) => {
  const cart = await findCustomerCart(userId);

  // Cart Already Empty

  if (!cart || cart.items.length === 0) {
    return cart;
  }

  // Remove All Cart Items

  cart.items = [];

  // Save Updated Cart

  return await saveCart(cart);
};
