// Normalize color
export const normalizeColor = (color = "") => {
  return color.trim().toLowerCase();
};

// Normalize size
export const normalizeSize = (size = "") => {
  return size.trim().toUpperCase();
};

// Create empty variant
export const createVariant = ({
  color = "",
  colorCode = "",
  size = "",
  stock = "",
  images = [],
} = {}) => {
  return {
    id: crypto.randomUUID(),
    color,
    colorCode,
    size,
    stock,
    images: [...images],
  };
};

// Group variants by color
export const groupVariantsByColor = (variants = []) => {
  const groups = new Map();

  variants.forEach((variant, index) => {
    const color = normalizeColor(variant.color);

    const key =
      variant.groupId ||
      (color
        ? `color:${color}`
        : `empty:${variant.id || variant._id || index}`);

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        color: variant.color,
        colorCode: variant.colorCode || "",
        variants: [],
      });
    }

    groups.get(key).variants.push({
      ...variant,
    });
  });

  return [...groups.values()];
};

// Convert groups back to individual variants
export const flattenVariantGroups = (groups = []) => {
  return groups.flatMap((group) =>
    group.variants.map((variant) => ({
      ...variant,
      color: group.color,
    })),
  );
};

// Calculate total stock
export const calculateTotalStock = (variants = []) => {
  return variants.reduce((total, variant) => {
    const stock = Number(variant.stock);

    return total + (Number.isSafeInteger(stock) && stock >= 0 ? stock : 0);
  }, 0);
};

// Generate variants for selected sizes
export const generateVariantsForSizes = (group, selectedSizes = []) => {
  const uniqueSizes = [
    ...new Set(selectedSizes.map(normalizeSize).filter(Boolean)),
  ];

  return uniqueSizes.map((size) => {
    // Check whether the size already exists
    const existingVariant = group.variants.find(
      (variant) => normalizeSize(variant.size) === size,
    );

    // Preserve existing variant
    if (existingVariant) {
      return existingVariant;
    }

    // Create new variant
    return createVariant({
      color: group.color,
      colorCode: group.colorCode,
      size,
      stock: "",
      images: group.sharedImages || [],
    });
  });
};
