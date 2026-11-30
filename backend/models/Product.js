import mongoose from "mongoose";

// Cloudinary Image Schema
const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

// Product Variant Schema
const variantSchema = new mongoose.Schema({
  color: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 50,
  },

  colorCode: {
    type: String,
    trim: true,
    match: /^#[0-9A-Fa-f]{6}$/,
    default: null,
  },

  size: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    maxlength: 30,
  },

  stock: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isSafeInteger,
  },

  images: {
    type: [imageSchema],
    default: [],
    validate: {
      validator: (images) => Array.isArray(images) && images.length <= 5,
      message: "Maximum 5 images are allowed per variant",
    },
  },
});

// Product Schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isFinite,
    },

    images: {
      type: [imageSchema],
      validate: {
        validator: (images) =>
          Array.isArray(images) && images.length >= 1 && images.length <= 5,
        message: "Product must contain 1 to 5 images",
      },
    },

    variants: {
      type: [variantSchema],
      validate: {
        validator: (variants) => {
          if (!Array.isArray(variants) || variants.length === 0) {
            return false;
          }

          if (variants.some((v) => !v.color || !v.size)) {
            return false;
          }

          const combinations = variants.map((variant) =>
            JSON.stringify([
              variant.color.trim().toLowerCase(),
              variant.size.trim().toUpperCase(),
            ]),
          );

          return new Set(combinations).size === variants.length;
        },

        message:
          "Variants are required and color-size combinations must be unique",
      },
    },

    highlights: {
      type: [String],
      default: [],
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

const Product = mongoose.model("Product", productSchema);

export default Product;
