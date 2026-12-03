import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { applyPricingToProducts } from "./pricingService.js";

const RELATED_PRODUCTS_LIMIT = 4;

export const getRelatedProducts = async (productId) => {
  // Find current product

  const currentProduct = await Product.findOne({
    _id: productId,
    isPublished: true,
    isDeleted: false,
    variants: {
      $elemMatch: {
        stock: { $gt: 0 },
      },
    },
  })
    .select("category")
    .lean();

  if (!currentProduct) {
    return null;
  }

  // Check category availability

  const category = await Category.findOne({
    _id: currentProduct.category,
    isActive: true,
    isDeleted: false,
  })
    .select("name")
    .lean();

  if (!category) {
    return null;
  }

  // Find related products

  const products = await Product.find({
    _id: { $ne: productId },

    category: category._id,

    isPublished: true,

    isDeleted: false,

    variants: {
      $elemMatch: {
        stock: { $gt: 0 },
      },
    },
  })
    .select("name category price images.url variants.stock")
    .sort({ createdAt: -1, _id: -1 })
    .limit(RELATED_PRODUCTS_LIMIT)
    .lean();

  // Apply best available offers

  const pricedProducts = await applyPricingToProducts(products);

  // Format response

  return pricedProducts.map((product) => ({
    _id: product._id,

    name: product.name,

    category,

    image: product.images?.[0]?.url || null,

    totalStock: product.variants.reduce(
      (total, variant) => total + variant.stock,
      0,
    ),

    pricing: product.pricing,
  }));
};
