export const normalizeCategoryData = (data) => {
  const normalizedData = { ...data };

  if (typeof normalizedData.isActive === "string") {
    const activeStatus = normalizedData.isActive.trim();

    if (activeStatus === "true") {
      normalizedData.isActive = true;
    } else if (activeStatus === "false") {
      normalizedData.isActive = false;
    }
  }

  return normalizedData;
};

export const validateCategory = (data) => {
  const { name, description, isActive } = data || {};

  const errors = {};

  // Name validation
  if (typeof name !== "string" || !name.trim()) {
    errors.name = "Category name is required";
  } else if (name.trim().length < 2) {
    errors.name = "Category name must contain at least 2 characters";
  } else if (name.trim().length > 100) {
    errors.name = "Category name must not exceed 100 characters";
  }

  // Description validation
  if (description !== undefined) {
    if (typeof description !== "string") {
      errors.description = "Description must be a string";
    } else if (description.trim().length > 500) {
      errors.description = "Description must not exceed 500 characters";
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
