export function validateProduct(formData) {
  const errors = {};

  const name = formData.name?.trim() || "";
  const description = formData.description?.trim() || "";
  const price = Number(formData.price);
  const variants = formData.variants || [];
  const images = formData.images || [];

  // Product name validation
  if (!name) {
    errors.name = "Product name is required.";
  } else if (name.length < 2 || name.length > 150) {
    errors.name = "Product name must be between 2 and 150 characters.";
  }

  // Description validation
  if (!description) {
    errors.description = "Description is required.";
  } else if (description.length > 3000) {
    errors.description = "Description cannot exceed 3000 characters.";
  }

  // Category validation
  if (!formData.category) {
    errors.category = "Please select a category.";
  }

  // Price validation
  if (String(formData.price ?? "").trim() === "") {
    errors.price = "Price is required.";
  } else if (!Number.isFinite(price) || price < 1) {
    errors.price = "Price must be at least ₹1.";
  }

  // Main product images validation
  if (images.length === 0) {
    errors.images = "At least one product image is required.";
  } else if (images.length > 5) {
    errors.images = "Maximum 5 product images are allowed.";
  }

  // Variant validation
  if (variants.length === 0) {
    errors.variants = "At least one variant is required.";
  }

  const variantCombinations = new Set();

  // Track unique new variant image files
  const newVariantImageFiles = new Set();

  variants.forEach((variant, index) => {
    const color = variant.color?.trim().toLowerCase() || "";
    const size = variant.size?.trim().toUpperCase() || "";
    const colorCode = variant.colorCode?.trim() || "";
    const stock = Number(variant.stock);
    const variantImages = variant.images || [];

    const prefix = `variants.${index}`;

    // Color validation
    if (!color) {
      errors[`${prefix}.color`] = "Color is required.";
    } else if (color.length > 50) {
      errors[`${prefix}.color`] = "Color cannot exceed 50 characters.";
    }

    // Color code validation
    if (colorCode && !/^#[0-9A-Fa-f]{6}$/.test(colorCode)) {
      errors[`${prefix}.colorCode`] = "Enter a valid hex color code.";
    }

    // Size validation
    if (!size) {
      errors[`${prefix}.size`] = "Size is required.";
    } else if (size.length > 30) {
      errors[`${prefix}.size`] = "Size cannot exceed 30 characters.";
    }

    // Stock validation
    if (String(variant.stock ?? "").trim() === "") {
      errors[`${prefix}.stock`] = "Stock is required.";
    } else if (!Number.isSafeInteger(stock) || stock < 0) {
      errors[`${prefix}.stock`] = "Stock must be a non-negative whole number.";
    }

    // Duplicate color and size validation
    if (color && size) {
      const combination = JSON.stringify([color, size]);

      if (variantCombinations.has(combination)) {
        errors[`${prefix}.duplicate`] =
          "This color and size combination already exists.";
      }

      variantCombinations.add(combination);
    }

    // Individual variant image limit
    if (variantImages.length > 5) {
      errors[`${prefix}.images`] = "Maximum 5 images per variant are allowed.";
    }

    // Collect unique newly selected variant image files
    variantImages.forEach((image) => {
      if (image.file) {
        newVariantImageFiles.add(image.file);
      }
    });
  });

  // Total unique new variant image limit
  if (newVariantImageFiles.size > 15) {
    errors.variants =
      "Maximum 15 new variant images can be uploaded at a time.";
  }

  // Publication status validation
  if (typeof formData.isPublished !== "boolean") {
    errors.isPublished = "Invalid publication status.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
