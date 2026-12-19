import mongoose from "mongoose";

import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../constants/orderConstants.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

import generateOrderId from "../utils/generateOrderId.js";

import { getCheckoutSummary } from "./checkoutService.js";

import {
  createOrderError,
  validateCreateOrderRequest,
} from "./order/orderValidation.js";

import { deductOrderStock } from "./order/orderInventory.js";

import {
  generateRequestHash,
  findExistingOrder,
  validateExistingOrderRequest,
} from "./order/orderIdempotency.js";

import {
  acquireCustomerOrderLock,
  getCustomerSnapshot,
  clearPurchasedCart,
} from "./order/orderHelpers.js";

import { validateExistingReservation } from "./order/orderReservation.js";

import { debitWallet } from "./wallet/walletDebitService.js";

import {
  isSandboxPaymentEnabled,
  isDemoWalletEnabled,
} from "../config/sandboxPayment.js";

const MAX_ORDER_ID_ATTEMPTS = 3;

// Create Wallet Order

export const createWalletOrder = async ({
  userId,
  addressId,
  paymentMethod,
  idempotencyKey,
  checkoutFingerprint,
}) => {
  // Restrict Simulated Wallet Payments

    if (
    !isSandboxPaymentEnabled() &&
    !isDemoWalletEnabled()
  ) {
    throw createOrderError(
      "Wallet payments are currently available only in test mode",
      403,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  // Validate Request

  validateCreateOrderRequest({
    userId,
    addressId,
    paymentMethod,
    idempotencyKey,
    checkoutFingerprint,
  });

  // Allow Wallet Payment Only

  if (paymentMethod !== PAYMENT_METHOD.WALLET) {
    throw createOrderError(
      "Only wallet payment is supported",
      400,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  // Generate Request Hash

  const requestHash = generateRequestHash({
    userId,
    addressId,
    paymentMethod,
    checkoutFingerprint,
  });

  // Retry in Case of Order ID Collision

  for (let attempt = 0; attempt < MAX_ORDER_ID_ATTEMPTS; attempt++) {
    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(
        async () => {
          // Acquire Customer Order Lock

          await acquireCustomerOrderLock(userId, session);

          // Validate Customer

          const customer = await getCustomerSnapshot(userId, session);

          // Check Existing Order Before Reading Cart

          const existingOrder = await findExistingOrder(
            userId,
            idempotencyKey,
            session,
          );

          const validatedOrder = validateExistingOrderRequest(
            existingOrder,
            requestHash,
          );

          // Return Existing Order on Retry

          if (validatedOrder) {
            return {
              order: validatedOrder,

              isExistingOrder: true,
            };
          }

          // Prevent Order Creation During Active Reservation

          await validateExistingReservation(userId, session);

          // Get Latest Checkout Summary

          const checkout = await getCheckoutSummary(userId, addressId, session);

          // Validate Checkout Fingerprint

          if (checkout.checkoutFingerprint !== checkoutFingerprint) {
            throw createOrderError(
              "Checkout details have changed. Please review your order.",
              409,
              ORDER_ERROR_CODES.CART_CHANGED,
            );
          }

          // Validate Wallet Payment Amount

          const amount = checkout.pricing.totalAmount;

          const currency = checkout.pricing.currency;

          if (
            !Number.isSafeInteger(amount) ||
            amount <= 0 ||
            currency !== "INR"
          ) {
            throw createOrderError(
              "Invalid wallet payment amount",
              400,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }

          // Create Order Document

          const order = new Order({
            orderId: generateOrderId(),

            user: userId,

            customer,

            items: checkout.items,

            deliveryAddress: checkout.deliveryAddress,

            pricing: checkout.pricing,

            paymentMethod: PAYMENT_METHOD.WALLET,

            paymentStatus: PAYMENT_STATUS.PAID,

            orderStatus: ORDER_STATUS.CONFIRMED,

            inventoryStatus: INVENTORY_STATUS.DEDUCTED,

            reservationExpiresAt: null,

            idempotencyKey,

            requestHash,

            statusHistory: [
              {
                status: ORDER_STATUS.CONFIRMED,

                changedBy: userId,

                note: "Wallet payment order confirmed",
              },
            ],
          });

          // Save Order Within Transaction

          await order.save({ session });

          // Deduct Wallet Balance

          const debitResult = await debitWallet({
            userId,

            amount,

            orderId: order._id,

            referenceId: `purchase:${order._id}`,

            description: `Payment for order ${order.orderId}`,

            session,
          });

          // Prevent Unexpected Duplicate Debit

          if (debitResult.alreadyProcessed) {
            throw createOrderError(
              "Wallet payment has already been processed",
              409,
              ORDER_ERROR_CODES.INVALID_PAYMENT_STATE,
            );
          }

          // Deduct Product Variant Stock

          await deductOrderStock(checkout.items, session);

          // Payment Completion Time

          const paidAt = new Date();

          // Create Payment Document

          const payment = new Payment({
            order: order._id,

            user: userId,

            method: PAYMENT_METHOD.WALLET,

            amount,

            currency,

            attemptNumber: 1,

            status: PAYMENT_STATUS.PAID,

            paidAt,

            statusHistory: [
              {
                status: PAYMENT_STATUS.PAID,

                note: "Payment completed using simulated store wallet",
              },
            ],
          });

          // Save Payment

          await payment.save({ session });

          // Clear Purchased Cart

          await clearPurchasedCart(userId, session);

          // Return Order Result

          return {
            order: order.toObject(),

            isExistingOrder: false,
          };
        },
        {
          readConcern: {
            level: "snapshot",
          },

          writeConcern: {
            w: "majority",
          },

          readPreference: "primary",
        },
      );

      return result;
    } catch (error) {
      // Handle Duplicate Key Errors

      if (error.code === 11000) {
        // Check Concurrent Idempotent Order

        const existingOrder = await findExistingOrder(userId, idempotencyKey);

        const validatedOrder = validateExistingOrderRequest(
          existingOrder,
          requestHash,
        );

        if (validatedOrder) {
          return {
            order: validatedOrder,

            isExistingOrder: true,
          };
        }

        // Retry Only Order ID Collisions

        if (error.keyPattern?.orderId === 1) {
          if (attempt + 1 < MAX_ORDER_ID_ATTEMPTS) {
            continue;
          }

          throw createOrderError(
            "Unable to generate a unique order ID. Please try again.",
            503,
            ORDER_ERROR_CODES.ORDER_ID_GENERATION_FAILED,
          );
        }
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
};
