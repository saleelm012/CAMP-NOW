import mongoose from "mongoose";

export const validateProductId = (productId) => {
  if (
    typeof productId !== "string" ||
    !mongoose.isObjectIdOrHexString(productId)
  ) {
    return {
      isValid: false,
      message: "Invalid product ID",
    };
  }

  return {
    isValid: true,
    data: productId,
  };
};
