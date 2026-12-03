import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { applyPricingToProducts } from "./pricingService.js";

export const getCustomerProducts = async (query) => {
  const { page, limit, search, category, minPrice, maxPrice, sort } = query;

  // Find available categories
  const categoryFilter = {
    isActive: true,
    isDeleted: false,
  };

  if (category) {
    categoryFilter._id = category;
  }

  const activeCategories = await Category.find(categoryFilter)
    .select("_id")
    .lean();

  const categoryIds = activeCategories.map((category) => category._id);

  // Product availability filter
  const productFilter = {
    isPublished: true,
    isDeleted: false,
    category: { $in: categoryIds },
    variants: {
      $elemMatch: {
        stock: { $gt: 0 },
      },
    },
  };

  // Product name search
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    productFilter.name = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  // Fetch eligible products
  const products = await Product.find(productFilter)
    .select("name category price images.url variants.stock createdAt")
    .populate("category", "name")
    .lean();

  // Apply best available offer
  const pricedProducts = await applyPricingToProducts(products);

  // Apply price range filter
  const filteredProducts = pricedProducts.filter((product) => {
    const finalPrice = product.pricing.finalPrice;

    if (minPrice !== null && finalPrice < minPrice) {
      return false;
    }

    if (maxPrice !== null && finalPrice > maxPrice) {
      return false;
    }

    return true;
  });

  // Apply product sorting
  const sortedProducts = filteredProducts.sort((a, b) => {
    let result = 0;

    switch (sort) {
      case "price_asc":
        result = a.pricing.finalPrice - b.pricing.finalPrice;
        break;

      case "price_desc":
        result = b.pricing.finalPrice - a.pricing.finalPrice;
        break;

      case "name_asc":
        result = a.name.localeCompare(b.name, "en", {
          sensitivity: "base",
        });
        break;

      case "name_desc":
        result = b.name.localeCompare(a.name, "en", {
          sensitivity: "base",
        });
        break;

      case "latest":
      default:
        result = new Date(b.createdAt) - new Date(a.createdAt);
        break;
    }

    return result || String(b._id).localeCompare(String(a._id));
  });

  // Calculate pagination
  const totalProducts = sortedProducts.length;

  const totalPages = Math.ceil(totalProducts / limit);

  const skip = (page - 1) * limit;

  // Select products for the requested page
  const paginatedProducts = sortedProducts.slice(skip, skip + limit);

  // Format customer product response
  const formattedProducts = paginatedProducts.map((product) => {
    const totalStock = product.variants.reduce(
      (total, variant) => total + variant.stock,
      0,
    );

    return {
      _id: product._id,
      name: product.name,
      category: product.category,
      image: product.images?.[0]?.url || null,
      totalStock,
      pricing: product.pricing,
    };
  });

  return {
    products: formattedProducts,
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      limit,
    },
  };
};
