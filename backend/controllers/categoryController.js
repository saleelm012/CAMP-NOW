import mongoose from "mongoose";

import {
  validateCategory,
  normalizeCategoryData,
} from "../validators/categoryValidator.js";

import {
  createCategory,
  getCategories,
  updateCategory,
  softDeleteCategory,
} from "../services/categoryService.js";

// Add category
export const addCategory = async (req, res) => {
  try {
    const data = normalizeCategoryData(req.body);

    const { isValid, errors } = validateCategory(data);

    if (!isValid) {
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    const category = await createCategory(data, req.file);

    return res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    if ([400, 409, 502].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid category data",
      });
    }

    console.error("Add category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// List categories
export const listCategories = async (req, res) => {
  try {
    const { page = "1", limit = "10", search = "" } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    // Validate pagination
    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100 ||
      !Number.isSafeInteger((pageNumber - 1) * limitNumber)
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    // Validate search
    if (typeof search !== "string" || search.length > 100) {
      return res.status(400).json({
        message: "Invalid search parameter",
      });
    }

    const result = await getCategories({
      page: pageNumber,
      limit: limitNumber,
      search: search.trim(),
    });

    return res.status(200).json({
      message: "Categories fetched successfully",
      ...result,
    });
  } catch (error) {
    console.error("List categories error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Edit category
export const editCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate category ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    // Normalize request data
    const data = normalizeCategoryData(req.body);

    // Validate request data
    const { isValid, errors } = validateCategory(data);

    if (!isValid) {
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    const category = await updateCategory(id, data, req.file);

    return res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    if ([400, 404, 409, 502].includes(error.statusCode)) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid category data",
      });
    }

    console.error("Edit category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate category ID
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await softDeleteCategory(id);

    return res.status(200).json({
      message: "Category deleted successfully",
      category,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    console.error("Delete category error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
