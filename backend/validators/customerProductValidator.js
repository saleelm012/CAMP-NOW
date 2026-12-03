import mongoose from "mongoose";

const ALLOWED_SORT_OPTIONS = [
  "latest",
  "price_asc",
  "price_desc",
  "name_asc",
  "name_desc",
];

export const validateCustomerProductQuery = (query) => {
  const {
    page = "1",
    limit = "12",
    search = "",
    category = "",
    minPrice,
    maxPrice,
    sort = "latest",
  } = query;

  const errors = {};

  // Page validation
  if (
    typeof page !== "string" ||
    !/^\d+$/.test(page) ||
    !Number.isSafeInteger(Number(page)) ||
    Number(page) < 1
  ) {
    errors.page = "Page must be a positive integer";
  }

  // Limit validation
  if (
    typeof limit !== "string" ||
    !/^\d+$/.test(limit) ||
    !Number.isSafeInteger(Number(limit)) ||
    Number(limit) < 1 ||
    Number(limit) > 100
  ) {
    errors.limit = "Limit must be between 1 and 100";
  }

  // Pagination offset validation
  if (!errors.page && !errors.limit) {
    const skip = (Number(page) - 1) * Number(limit);

    if (!Number.isSafeInteger(skip)) {
      errors.page = "Page number is too large";
    }
  }

  // Search validation
  if (typeof search !== "string") {
    errors.search = "Search must be a string";
  } else if (search.trim().length > 150) {
    errors.search = "Search must not exceed 150 characters";
  }

  // Category validation
  if (
    typeof category !== "string" ||
    (category !== "" && !mongoose.isObjectIdOrHexString(category))
  ) {
    errors.category = "Invalid category ID";
  }

  // Price validation
  const isValidPrice = (value) => {
    return (
      typeof value === "string" &&
      /^\d+(\.\d{1,2})?$/.test(value) &&
      Number.isFinite(Number(value)) &&
      Number(value) >= 0
    );
  };

  if (minPrice !== undefined && !isValidPrice(minPrice)) {
    errors.minPrice = "Invalid minimum price";
  }

  if (maxPrice !== undefined && !isValidPrice(maxPrice)) {
    errors.maxPrice = "Invalid maximum price";
  }

  // Price range validation
  if (
    !errors.minPrice &&
    !errors.maxPrice &&
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number(minPrice) > Number(maxPrice)
  ) {
    errors.priceRange = "Minimum price cannot exceed maximum price";
  }

  // Sorting validation
  if (typeof sort !== "string" || !ALLOWED_SORT_OPTIONS.includes(sort)) {
    errors.sort = "Invalid sorting option";
  }

  // Return validation errors
  if (Object.keys(errors).length > 0) {
    return {
      isValid: false,
      errors,
      data: null,
    };
  }

  // Return normalized query data
  return {
    isValid: true,
    errors: {},
    data: {
      page: Number(page),
      limit: Number(limit),
      search: search.trim(),
      category: category || null,
      minPrice: minPrice !== undefined ? Number(minPrice) : null,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : null,
      sort,
    },
  };
};
