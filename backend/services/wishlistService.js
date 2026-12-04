import mongoose from "mongoose";

import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

import { applyPricingToProducts } from "./pricingService.js";

// Add product to wishlist

export const addToWishlist = async (userId, productId) => {
  if (!mongoose.isObjectIdOrHexString(productId)) {
    const error = new Error("Invalid product ID");
    error.statusCode = 400;
    throw error;
  }

  // Check product availability

  const product = await Product.findOne({
    _id: productId,
    isPublished: true,
    isDeleted: false,
  })
    .select("category")
    .lean();

  if (!product) {
    const error = new Error("Product is unavailable");
    error.statusCode = 404;
    throw error;
  }

  // Check category availability

  const category = await Category.exists({
    _id: product.category,
    isActive: true,
    isDeleted: false,
  });

  if (!category) {
    const error = new Error("Product is unavailable");
    error.statusCode = 404;
    throw error;
  }

  // Add product without duplicates

  const filter = { user: userId };

  const update = {
    $addToSet: {
      products: productId,
    },
  };

  try {
    return await Wishlist.findOneAndUpdate(filter, update, {
      upsert: true,
      new: true,
      runValidators: true,
    });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.user) {
      return await Wishlist.findOneAndUpdate(filter, update, {
        new: true,
        runValidators: true,
      });
    }

    throw error;
  }
};

// Remove product from wishlist

export const removeFromWishlist = async (userId, productId) => {
  if (!mongoose.isObjectIdOrHexString(productId)) {
    const error = new Error("Invalid product ID");
    error.statusCode = 400;
    throw error;
  }

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: userId },
    {
      $pull: {
        products: productId,
      },
    },
    {
      new: true,
    },
  );

  return wishlist;
};

// Get user wishlist

export const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({
    user: userId,
  })
    .populate({
      path: "products",

      match: {
        isPublished: true,
        isDeleted: false,
      },

      select: "name category price images.url variants.stock",

      populate: {
        path: "category",

        match: {
          isActive: true,
          isDeleted: false,
        },

        select: "name",
      },
    })
    .lean();

  if (!wishlist) {
    return [];
  }

  // Remove unavailable category products

  const products = wishlist.products.filter(
    (product) => product.category !== null,
  );

  // Apply existing offer pricing

  const pricedProducts = await applyPricingToProducts(products);

  // Format wishlist response

  return pricedProducts.map((product) => {
    const totalStock = product.variants.reduce(
      (total, variant) => total + variant.stock,
      0,
    );

    return {
      _id: product._id,
      name: product.name,
      category: product.category,
      images: product.images,
      pricing: product.pricing,
      totalStock,
      isAvailable: totalStock > 0,
    };
  });
};
