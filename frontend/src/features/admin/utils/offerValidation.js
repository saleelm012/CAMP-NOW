export const validateOffer = (values) => {
  const errors = {};

  // Offer name validation
  if (
    !values.name?.trim() ||
    values.name.trim().length < 2 ||
    values.name.trim().length > 100
  ) {
    errors.name = "Offer name must be between 2 and 100 characters";
  }

  // Offer type validation
  if (!["product", "category"].includes(values.offerType)) {
    errors.offerType = "Please select a valid offer type";
  }

  // Product validation
  if (values.offerType === "product" && !values.productId) {
    errors.productId = "Please select a product";
  }

  // Category validation
  if (values.offerType === "category" && !values.categoryId) {
    errors.categoryId = "Please select a category";
  }

  // Discount validation
  const discount = Number(values.discountPercentage);

  if (!Number.isFinite(discount) || discount < 1 || discount > 90) {
    errors.discountPercentage = "Discount must be between 1% and 90%";
  }

  // Date validation
  const startDate = new Date(values.startDate);
  const endDate = new Date(values.endDate);

  if (!values.startDate || Number.isNaN(startDate.getTime())) {
    errors.startDate = "Please select a valid start date";
  }

  if (!values.endDate || Number.isNaN(endDate.getTime())) {
    errors.endDate = "Please select a valid end date";
  }

  // Date comparison
  if (!errors.startDate && !errors.endDate && endDate <= startDate) {
    errors.endDate = "End date must be after start date";
  }

  // Active status validation
  if (typeof values.isActive !== "boolean") {
    errors.isActive = "Invalid offer status";
  }

  // Expired offer validation
  if (
    values.isActive === true &&
    !errors.endDate &&
    endDate.getTime() <= Date.now()
  ) {
    errors.endDate = "An expired offer cannot be activated";
  }

  return errors;
};
