import mongoose from "mongoose";

const offerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    offerType: {
      type: String,
      enum: ["product", "category"],
      required: true,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
      required: function () {
        return this.offerType === "product";
      },
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      required: function () {
        return this.offerType === "category";
      },
    },

    discountPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 90,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return value > this.startDate;
        },
        message: "End date must be after start date",
      },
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
    optimisticConcurrency: true,
  },
);

offerSchema.pre("validate", function () {
  if (this.offerType === "product" && this.categoryId) {
    this.invalidate(
      "categoryId",
      "Product offer cannot have a category reference",
    );
  }

  if (this.offerType === "category" && this.productId) {
    this.invalidate(
      "productId",
      "Category offer cannot have a product reference",
    );
  }
});

offerSchema.index({
  offerType: 1,
  productId: 1,
  isActive: 1,
  isDeleted: 1,
});

offerSchema.index({
  offerType: 1,
  categoryId: 1,
  isActive: 1,
  isDeleted: 1,
});

const Offer = mongoose.model("Offer", offerSchema);

export default Offer;
