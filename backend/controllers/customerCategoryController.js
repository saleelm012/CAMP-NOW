import { getCustomerCategories } from "../services/customerCategoryService.js";

export const listCustomerCategories = async (req, res) => {
  try {
    const categories = await getCustomerCategories();

    return res.status(200).json({
      message: "Categories fetched successfully",
      categories,
    });
  } catch (error) {
    console.error("Customer category error:", error);

    return res.status(500).json({
      message: "Failed to fetch categories",
    });
  }
};
