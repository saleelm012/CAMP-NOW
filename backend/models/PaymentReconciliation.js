import mongoose from "mongoose";

const reconciliationSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },

    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
    },

    razorpayPaymentId: {
      type: String,
      required: true,
      trim: true,
    },

    razorpayOrderId: {
      type: String,
      required: true,
      trim: true,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending_review", "resolved"],
      default: "pending_review",
      required: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

reconciliationSchema.index({ razorpayPaymentId: 1 }, { unique: true });

reconciliationSchema.index({
  status: 1,
  createdAt: 1,
});

const PaymentReconciliation = mongoose.model(
  "PaymentReconciliation",
  reconciliationSchema,
);

export default PaymentReconciliation;
