import { validateCustomerProductQuery } from "../validators/customerProductValidator.js";
import { getCustomerProducts } from "../services/customerProductService.js";

export const listCustomerProducts = async (req, res) => {
  try {
    // Validate query parameters
    const validation = validateCustomerProductQuery(req.query);

    if (!validation.isValid) {
      return res.status(400).json({
        message: "Invalid query parameters",
        errors: validation.errors,
      });
    }

    // Fetch customer products
    const result = await getCustomerProducts(validation.data);

    // Return successful response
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
