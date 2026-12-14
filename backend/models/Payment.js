import mongoose from "mongoose";

import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  REFUND_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

const paymentSchema = new mongoose.Schema(
  {
    // Order Reference

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      immutable: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    // Payment Method

    method: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      required: true,
      immutable: true,
    },

    // Payment Provider Mode

    providerMode: {
      type: String,
      enum: Object.values(PAYMENT_PROVIDER_MODE),
      immutable: true,
    },

    // Gateway Order Creation State

    gatewayOrderStatus: {
      type: String,
      enum: Object.values(GATEWAY_ORDER_STATUS),
    },

    // Payment Amount (Paise)

    amount: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
      required: true,
      immutable: true,
    },

    // Payment Attempt

    attemptNumber: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    // Payment Status

    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      required: true,
    },

    // Razorpay References

    razorpayOrderId: {
      type: String,
      trim: true,
    },

    razorpayPaymentId: {
      type: String,
      trim: true,
    },

    // Payment Verification

    verifiedAt: {
      type: Date,
      default: null,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    // Payment Failure Details

    failure: {
      code: {
        type: String,
        trim: true,
        default: "",
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      failedAt: {
        type: Date,
        default: null,
      },
    },

    // Refund Details

    refund: {
      razorpayRefundId: {
        type: String,
        trim: true,
      },

      amount: {
        type: Number,
        min: 0,
        default: 0,
        validate: Number.isSafeInteger,
      },

      status: {
        type: String,
        enum: Object.values(REFUND_STATUS),
        default: REFUND_STATUS.NONE,
      },

      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      requestedAt: {
        type: Date,
        default: null,
      },

      processedAt: {
        type: Date,
        default: null,
      },
    },

    // Payment History

    statusHistory: [
      {
        status: {
          type: String,
          enum: Object.values(PAYMENT_STATUS),
          required: true,
        },

        note: {
          type: String,
          trim: true,
          maxlength: 500,
          default: "",
        },

        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

// Prevent Duplicate Attempt Numbers

paymentSchema.index(
  {
    order: 1,
    attemptNumber: 1,
  },
  {
    unique: true,
  },
);

// Razorpay Order Lookup
// Multiple payment attempts may share a Razorpay order.

paymentSchema.index({
  razorpayOrderId: 1,
});

// Prevent Duplicate Razorpay Payment Records

paymentSchema.index(
  {
    razorpayPaymentId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      razorpayPaymentId: { $type: "string" },
    },
  },
);

// Prevent Duplicate Refund References

paymentSchema.index(
  {
    "refund.razorpayRefundId": 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      "refund.razorpayRefundId": { $type: "string" },
    },
  },
);

// Customer Payment History

paymentSchema.index({
  user: 1,
  createdAt: -1,
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
