export function buildProductFormData(values, isEditing = false) {
  const formData = new FormData();

  const existingImagePublicIds = [];
  const variantImageIndexes = new Map();

  let nextVariantImageIndex = 0;

  // Main product images
  values.images.forEach((image) => {
    if (image.file) {
      formData.append("images", image.file);
    } else if (image.publicId) {
      existingImagePublicIds.push(image.publicId);
    }
  });

  // Product variants
  const variants = values.variants.map((variant) => {
    const imageIndexes = [];
    const existingVariantImagePublicIds = [];

    (variant.images || []).forEach((image) => {
      if (image.file) {
        if (!variantImageIndexes.has(image.file)) {
          formData.append("variantImages", image.file);

          variantImageIndexes.set(
            image.file,
            nextVariantImageIndex
          );

          nextVariantImageIndex++;
        }

        imageIndexes.push(
          variantImageIndexes.get(image.file)
        );
      } else if (image.publicId) {
        existingVariantImagePublicIds.push(image.publicId);
      }
    });

    const variantData = {
      color: variant.color.trim().toLowerCase(),
      colorCode: variant.colorCode?.trim() || null,
      size: variant.size.trim().toUpperCase(),
      stock: Number(variant.stock),
      imageIndexes: [...new Set(imageIndexes)],
    };

    if (isEditing) {
      variantData.existingImages =
        existingVariantImagePublicIds;

      const originalColor =
        variant.originalColor?.trim().toLowerCase();

      const originalSize =
        variant.originalSize?.trim().toUpperCase();

      if (
        variant._id &&
        originalColor === variantData.color &&
        originalSize === variantData.size
      ) {
        variantData._id = variant._id;
      }
    }

    return variantData;
  });

  // Product highlights
  const highlights = (values.highlights || [])
    .map((highlight) => highlight.trim())
    .filter(Boolean);

  // Product details
  const productData = {
    name: values.name.trim(),
    description: values.description.trim(),
    category: values.category,
    price: Number(values.price),
    highlights,
    variants,
    isPublished: values.isPublished,
  };

  // Additional fields required for editing
  if (isEditing) {
    productData.existingImages =
      existingImagePublicIds;

    productData.__v = values.__v;
  }

  // Convert product details into JSON string
  formData.append("data", JSON.stringify(productData));

  return formData;
}