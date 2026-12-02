import mongoose from "mongoose";

// Strict ISO date validation

const isValidISODate = (value) => {
  if (typeof value !== "string") {
    return false;
  }

  const isoPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

  if (!isoPattern.test(value)) {
    return false;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const normalizedValue = value.includes(".")
    ? value
    : value.replace("Z", ".000Z");

  return date.toISOString() === normalizedValue;
};

export const validateOffer = (data) => {
  const errors = {};

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      isValid: false,
      errors: {
        data: "Invalid offer data",
      },
    };
  }

  const {
    name,
    offerType,
    productId,
    categoryId,
    discountPercentage,
    startDate,
    endDate,
    isActive,
  } = data;

  // Offer name validation

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 100
  ) {
    errors.name = "Offer name must be between 2 and 100 characters";
  }

  // Offer type validation

  if (!["product", "category"].includes(offerType)) {
    errors.offerType = "Invalid offer type";
  }

  // Product offer validation

  if (offerType === "product") {
    if (
      typeof productId !== "string" ||
      !mongoose.isObjectIdOrHexString(productId)
    ) {
      errors.productId = "A valid product is required";
    }

    if (categoryId != null) {
      errors.categoryId = "Product offer cannot have a category reference";
    }
  }

  // Category offer validation

  if (offerType === "category") {
    if (
      typeof categoryId !== "string" ||
      !mongoose.isObjectIdOrHexString(categoryId)
    ) {
      errors.categoryId = "A valid category is required";
    }

    if (productId != null) {
      errors.productId = "Category offer cannot have a product reference";
    }
  }

  // Discount validation

  if (
    typeof discountPercentage !== "number" ||
    !Number.isFinite(discountPercentage) ||
    discountPercentage < 1 ||
    discountPercentage > 90
  ) {
    errors.discountPercentage = "Discount percentage must be between 1 and 90";
  }

  // Date validation

  if (!isValidISODate(startDate)) {
    errors.startDate = "A valid ISO start date is required";
  }

  if (!isValidISODate(endDate)) {
    errors.endDate = "A valid ISO end date is required";
  }

  if (!errors.startDate && !errors.endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      errors.endDate = "End date must be after start date";
    }
  }

  // Active status validation

  if (isActive !== undefined && typeof isActive !== "boolean") {
    errors.isActive = "Active status must be a boolean";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
