import mongoose from "mongoose";

const categoryImageSchema = new mongoose.Schema(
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

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    image: {
      type: categoryImageSchema,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Case-insensitive partial unique index
categorySchema.index(
  { name: 1 },
  {
    name: "category_name_partial_unique",

    unique: true,

    partialFilterExpression: {
      isDeleted: false,
    },

    collation: {
      locale: "en",
      strength: 2,
    },
  },
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
