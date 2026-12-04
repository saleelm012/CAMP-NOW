import Cart from "../../models/Cart.js";

import { createCartError, validateId } from "./cartValidation.js";

// Find Customer Cart

export const findCustomerCart = async (userId) => {
  validateId(userId, "user ID");

  return await Cart.findOne({
    user: userId,
  });
};

// Find or Create Customer Cart

export const findOrCreateCart = async (userId) => {
  const cart = await findCustomerCart(userId);

  if (cart) {
    return cart;
  }

  return new Cart({
    user: userId,
    items: [],
  });
};

// Find Customer Cart Item

export const findCartItem = async (userId, cartItemId) => {
  validateId(cartItemId, "cart item ID");

  const cart = await findCustomerCart(userId);

  if (!cart) {
    throw createCartError("Cart not found", 404);
  }

  const item = cart.items.id(cartItemId);

  if (!item) {
    throw createCartError("Cart item not found", 404);
  }

  return { cart, item };
};

// Save Cart with Conflict Handling

export const saveCart = async (cart) => {
  try {
    return await cart.save();
  } catch (error) {
    if (error.name === "VersionError" || error.code === 11000) {
      throw createCartError("Cart was updated. Please try again", 409);
    }

    throw error;
  }
};
