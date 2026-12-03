import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { applyPricingToProducts } from "./pricingService.js";

export const getCustomerProductDetails = async (productId) => {
  // Find available product

  const product = await Product.findOne({
    _id: productId,
    isPublished: true,
    isDeleted: false,
    variants: {
      $elemMatch: {
        stock: { $gt: 0 },
      },
    },
  })
    .select("name description category price images variants highlights")
    .lean();

  // Product availability check

  if (!product) {
    return null;
  }

  // Category availability check

  const category = await Category.findOne({
    _id: product.category,
    isActive: true,
    isDeleted: false,
  })
    .select("name")
    .lean();

  if (!category) {
    return null;
  }

  // Apply best available offer

  const [pricedProduct] = await applyPricingToProducts([
    {
      ...product,
      category,
    },
  ]);

  // Calculate total stock

  const totalStock = product.variants.reduce(
    (total, variant) => total + variant.stock,
    0,
  );

  // Format product response

  return {
    _id: product._id,

    name: product.name,

    description: product.description,

    category,

    images: product.images.map((image) => ({
      url: image.url,
    })),

    variants: product.variants.map((variant) => ({
      _id: variant._id,
      color: variant.color,
      colorCode: variant.colorCode || null,
      size: variant.size,
      stock: variant.stock,
      isAvailable: variant.stock > 0,

      images: (variant.images || []).map((image) => ({
        url: image.url,
      })),
    })),

    highlights: product.highlights || [],

    totalStock,

    isAvailable: totalStock > 0,

    pricing: pricedProduct.pricing,
  };
};
