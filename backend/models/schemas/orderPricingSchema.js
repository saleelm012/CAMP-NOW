import mongoose from "mongoose";

const orderPricingSchema = new mongoose.Schema(
  {
    subtotal: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    shippingCharge: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    tax: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
      required: true,
    },
  },
  {
    _id: false,
  },
);

export default orderPricingSchema;
