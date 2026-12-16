import mongoose from "mongoose";

import orderItemSchema from "./schemas/orderItemSchema.js";
import orderAddressSchema from "./schemas/orderAddressSchema.js";
import orderPricingSchema from "./schemas/orderPricingSchema.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  RETURN_STATUS,
} from "../constants/orderConstants.js";

import { REFUND_METHOD } from "../constants/refundConstants.js";

const orderSchema = new mongoose.Schema(
  {
    // Order Identification

    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      immutable: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    // Customer Snapshot

    customer: {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },

      phone: {
        type: String,
        required: true,
        trim: true,
      },
    },

    // Ordered Products

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,

        message: "Order must contain at least one item",
      },
    },

    // Delivery Address

    deliveryAddress: {
      type: orderAddressSchema,
      required: true,
    },

    // Order Pricing

    pricing: {
      type: orderPricingSchema,
      required: true,
    },

    // Payment Method

    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      required: true,
    },

    // Payment Status

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS).filter(
        (status) => status !== PAYMENT_STATUS.AUTHORIZED,
      ),
      default: PAYMENT_STATUS.PENDING,
      required: true,
    },

    // Customer Refund Preference

    refundPreference: {
      method: {
        type: String,
        enum: Object.values(REFUND_METHOD),
        default: null,
      },

      selectedAt: {
        type: Date,
        default: null,
      },
    },

    // Order Status

    orderStatus: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
      required: true,
    },

    // Inventory Management

    inventoryStatus: {
      type: String,
      enum: Object.values(INVENTORY_STATUS),
      default: INVENTORY_STATUS.PENDING,
      required: true,
    },

    reservationExpiresAt: {
      type: Date,
      default: null,
    },

    // Cancellation Details

    cancellation: {
      reason: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      cancelledAt: {
        type: Date,
        default: null,
      },

      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },

    // Return Management

    returnRequest: {
      status: {
        type: String,
        enum: Object.values(RETURN_STATUS),
        default: RETURN_STATUS.NONE,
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

      reviewedAt: {
        type: Date,
        default: null,
      },

      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      adminNote: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      completedAt: {
        type: Date,
        default: null,
      },
    },

    // Delivery Information

    deliveredAt: {
      type: Date,
      default: null,
    },

    // Order Status History

    statusHistory: [
      {
        status: {
          type: String,
          enum: Object.values(ORDER_STATUS),
          required: true,
        },

        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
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

    // Duplicate Order Prevention

    idempotencyKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
      immutable: true,
    },

    requestHash: {
      type: String,
      required: true,
      match: /^[a-f0-9]{64}$/,
      immutable: true,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

// Customer Order Listing

orderSchema.index({
  user: 1,
  createdAt: -1,
});

// Admin Order Listing

orderSchema.index({
  createdAt: -1,
});

// Order Status Filtering

orderSchema.index({
  orderStatus: 1,
  createdAt: -1,
});

// Expired Stock Reservation Lookup

orderSchema.index({
  inventoryStatus: 1,
  reservationExpiresAt: 1,
});

// Duplicate Order Prevention

orderSchema.index(
  {
    user: 1,
    idempotencyKey: 1,
  },
  {
    unique: true,
  },
);

// Prevent Multiple Active Online Reservations

orderSchema.index(
  {
    user: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      paymentMethod: PAYMENT_METHOD.RAZORPAY,

      inventoryStatus: INVENTORY_STATUS.RESERVED,
    },
  },
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
