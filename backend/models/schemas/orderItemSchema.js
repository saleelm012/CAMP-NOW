import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  // Original Cart Item Identity

  cartItemId: {
    type: mongoose.Schema.Types.ObjectId,
    immutable: true,
  },

  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },

  variantId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  color: {
    type: String,
    required: true,
    trim: true,
  },

  size: {
    type: String,
    required: true,
    trim: true,
  },

  image: {
    type: String,
    default: null,
  },

  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: Number.isSafeInteger,
  },

  originalPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isSafeInteger,
  },

  discount: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isSafeInteger,
    default: 0,
  },

  finalPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isSafeInteger,
  },

  itemTotal: {
    type: Number,
    required: true,
    min: 0,
    validate: Number.isSafeInteger,
  },
});

export default orderItemSchema;
