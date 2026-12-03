import { validateCustomerProductQuery } from "../validators/customerProductValidator.js";
import { validateProductId } from "../validators/productDetailsValidator.js";

import { getCustomerProducts } from "../services/customerProductService.js";
import { getCustomerProductDetails } from "../services/productDetailsService.js";
import { getRelatedProducts } from "../services/relatedProductService.js";

// Customer Product Listing

export const listCustomerProducts = async (req, res) => {
  try {
    const validation = validateCustomerProductQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        message: "Invalid query parameters",
        errors: validation.errors,
      });
    }

    const result = await getCustomerProducts(validation.data);

    return res.status(200).json({
      message: "Products fetched successfully",
      products: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Customer product listing error:", error);

    return res.status(500).json({
      message: "Failed to fetch products",
    });
  }
};

// Customer Product Details

export const getProductDetails = async (req, res) => {
  try {
    const validation = validateProductId(req.params.id);

    if (!validation.isValid) {
      return res.status(400).json({
        message: validation.message,
      });
    }

    const product = await getCustomerProductDetails(validation.data);

    if (!product) {
      return res.status(404).json({
        message: "Product is unavailable",
      });
    }

    return res.status(200).json({
      message: "Product details fetched successfully",
      product,
    });
  } catch (error) {
    console.error("Customer product details error:", error);

    return res.status(500).json({
      message: "Failed to fetch product details",
    });
  }
};

// Related Products

export const listRelatedProducts = async (req, res) => {
  try {
    const validation = validateProductId(req.params.id);

    if (!validation.isValid) {
      return res.status(400).json({
        message: validation.message,
      });
    }

    const products = await getRelatedProducts(validation.data);

    if (products === null) {
      return res.status(404).json({
        message: "Product is unavailable",
      });
    }

    return res.status(200).json({
      message: "Related products fetched successfully",
      products,
    });
  } catch (error) {
    console.error("Related products error:", error);

    return res.status(500).json({
      message: "Failed to fetch related products",
    });
  }
};
