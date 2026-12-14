import mongoose from "mongoose";

import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import paymentConfig from "../config/payment.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

import generateOrderId from "../utils/generateOrderId.js";

import { getCheckoutSummary } from "./checkoutService.js";

import {
  createOrderError,
  validateCreateOrderRequest,
} from "./order/orderValidation.js";

import { reserveOrderStock } from "./order/orderInventory.js";

import {
  acquireCustomerOrderLock,
  getCustomerSnapshot,
} from "./order/orderHelpers.js";

import {
  generateRequestHash,
  findExistingOrder,
  validateExistingOrderRequest,
} from "./order/orderIdempotency.js";

import { validateExistingReservation } from "./order/orderReservation.js";

import { prepareGatewayOrder } from "./payment/gatewayOrderService.js";

import { recoverGatewayOrder } from "./payment/gatewayOrderRecovery.js";

import {
  assertGatewayAvailable,
  isGatewayRateLimitError,
  getGatewayRetryAfter,
} from "./payment/gatewayRateLimiter.js";

const normalizeRateLimitError = () => {
  const error = new Error(
    "Payment gateway is temporarily unavailable. Please try again later.",
  );
  error.statusCode = 429;
  error.code = "GATEWAY_RATE_LIMITED";
  error.retryAfter = Math.max(1, getGatewayRetryAfter());
  return error;
};

const MAX_ORDER_ID_ATTEMPTS = 3;

const TRANSACTION_OPTIONS = {
  readConcern: { level: "snapshot" },
  writeConcern: { w: "majority" },
  readPreference: "primary",
};

// Get Existing Payment

const getExistingPayment = async (orderId, userId, session = null) => {
  const payment = await Payment.findOne({
    order: orderId,
    user: userId,
    attemptNumber: 1,
  })
    .session(session)
    .lean();

  if (!payment) {
    throw createOrderError(
      "Payment information is unavailable",
      500,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  return payment;
};

// Initialize Gateway Order Outside Transaction

const initializeGatewayOrder = async ({ order, payment, userId }) => {
  if (payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST) {
    throw createOrderError(
      "Legacy payment cannot be resumed through Razorpay Test Mode",
      409,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  // Existing gateway order is already ready

  if (
    payment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATED &&
    payment.razorpayOrderId
  ) {
    return payment;
  }

  // Recover uncertain gateway requests

  if (
    payment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATING ||
    payment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.UNKNOWN
  ) {
    let recoveredPayment = null;

    try {
      recoveredPayment = await recoverGatewayOrder({
        order,
        payment,
        userId,
      });
    } catch (error) {
      if (isGatewayRateLimitError(error)) throw normalizeRateLimitError();
      console.error("Gateway order recovery failed:", error);
    }

    if (recoveredPayment) {
      return recoveredPayment;
    }

    throw createOrderError(
      "Payment initialization is being processed. Please check again shortly.",
      409,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  // Check before claiming: no external request has been made yet.
  assertGatewayAvailable();

  // Claim gateway initialization exactly once

  const claimedPayment = await Payment.findOneAndUpdate(
    {
      _id: payment._id,
      order: order._id,
      user: userId,
      status: PAYMENT_STATUS.PENDING,
      gatewayOrderStatus: GATEWAY_ORDER_STATUS.NOT_STARTED,
      razorpayOrderId: { $exists: false },
    },
    {
      $set: {
        gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATING,
      },
      $inc: {
        __v: 1,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  ).lean();

  if (!claimedPayment) {
    const latestPayment = await getExistingPayment(order._id, userId);

    if (
      latestPayment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATED &&
      latestPayment.razorpayOrderId
    ) {
      return latestPayment;
    }

    throw createOrderError(
      "Payment initialization is already in progress.",
      409,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }

  let gatewayCallStarted = false;

  try {
    // A cooldown may have started while the database claim was running.
    assertGatewayAvailable();
    gatewayCallStarted = true;

    // External API call outside MongoDB transaction

    const gatewayOrder = await prepareGatewayOrder({
      amount: claimedPayment.amount,
      receipt: order.orderId,
    });

    // Save gateway order reference

    const updatedPayment = await Payment.findOneAndUpdate(
      {
        _id: claimedPayment._id,
        order: order._id,
        user: userId,
        status: PAYMENT_STATUS.PENDING,
        gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATING,
      },
      {
        $set: {
          razorpayOrderId: gatewayOrder.razorpayOrderId,
          gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
        },
        $inc: {
          __v: 1,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();

    if (updatedPayment) {
      return updatedPayment;
    }

    // Recovery may have synchronized the gateway order

    const latestPayment = await getExistingPayment(order._id, userId);

    if (
      latestPayment.status === PAYMENT_STATUS.PENDING &&
      latestPayment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATED &&
      latestPayment.razorpayOrderId === gatewayOrder.razorpayOrderId
    ) {
      return latestPayment;
    }

    throw new Error(
      "Gateway order was created but payment synchronization failed",
    );
  } catch (error) {
    // Only reset to NOT_STARTED if this invocation never entered the gateway call.
    // All external failures, including 429, remain uncertain.

    await Payment.updateOne(
      {
        _id: claimedPayment._id,
        user: userId,
        status: PAYMENT_STATUS.PENDING,
        __v: claimedPayment.__v,
        razorpayOrderId: { $exists: false },
        gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATING,
      },
      {
        $set: {
          gatewayOrderStatus: gatewayCallStarted
            ? GATEWAY_ORDER_STATUS.UNKNOWN
            : GATEWAY_ORDER_STATUS.NOT_STARTED,
        },
        $inc: {
          __v: 1,
        },
      },
    ).catch((updateError) => {
      console.error("Unable to record uncertain gateway state:", updateError);
    });

    console.error("Gateway initialization error:", error);

    if (isGatewayRateLimitError(error)) throw normalizeRateLimitError();

    throw createOrderError(
      "Payment initialization could not be confirmed. Please check your order before trying again.",
      503,
      ORDER_ERROR_CODES.ORDER_CREATION_FAILED,
    );
  }
};
// Create Online Order

export const createOnlineOrder = async ({
  userId,
  addressId,
  paymentMethod,
  idempotencyKey,
  checkoutFingerprint,
}) => {
  // Validate environment and payment mode

  if (
    !["development", "test"].includes(process.env.NODE_ENV) ||
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    throw createOrderError(
      "Online payment is unavailable",
      503,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  validateCreateOrderRequest({
    userId,
    addressId,
    paymentMethod,
    idempotencyKey,
    checkoutFingerprint,
  });

  if (paymentMethod !== PAYMENT_METHOD.RAZORPAY) {
    throw createOrderError(
      "Invalid online payment method",
      400,
      ORDER_ERROR_CODES.UNSUPPORTED_PAYMENT_METHOD,
    );
  }

  const requestHash = generateRequestHash({
    userId,
    addressId,
    paymentMethod,
    checkoutFingerprint,
  });

  for (let attempt = 0; attempt < MAX_ORDER_ID_ATTEMPTS; attempt++) {
    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        await acquireCustomerOrderLock(userId, session);

        const customer = await getCustomerSnapshot(userId, session);

        const existingOrder = await findExistingOrder(
          userId,
          idempotencyKey,
          session,
        );

        const validatedOrder = validateExistingOrderRequest(
          existingOrder,
          requestHash,
        );

        if (validatedOrder) {
          const payment = await getExistingPayment(
            validatedOrder._id,
            userId,
            session,
          );

          return {
            order: validatedOrder,
            payment,
            isExistingOrder: true,
          };
        }

        assertGatewayAvailable();

        await validateExistingReservation(userId, session);

        const checkout = await getCheckoutSummary(userId, addressId, session);

        if (checkout.checkoutFingerprint !== checkoutFingerprint) {
          throw createOrderError(
            "Checkout details have changed. Please review your order.",
            409,
            ORDER_ERROR_CODES.CART_CHANGED,
          );
        }

        const orderId = generateOrderId();

        const reservationExpiresAt = new Date(
          Date.now() + paymentConfig.reservationMinutes * 60 * 1000,
        );

        await reserveOrderStock(checkout.items, session);

        const order = new Order({
          orderId,
          user: userId,
          customer,
          items: checkout.items,
          deliveryAddress: checkout.deliveryAddress,
          pricing: checkout.pricing,
          paymentMethod: PAYMENT_METHOD.RAZORPAY,
          paymentStatus: PAYMENT_STATUS.PENDING,
          orderStatus: ORDER_STATUS.PENDING,
          inventoryStatus: INVENTORY_STATUS.RESERVED,
          reservationExpiresAt,
          idempotencyKey,
          requestHash,
          statusHistory: [
            {
              status: ORDER_STATUS.PENDING,
              changedBy: userId,
              note: "Online payment initiated",
            },
          ],
        });

        await order.save({ session });

        const payment = new Payment({
          order: order._id,
          user: userId,
          method: PAYMENT_METHOD.RAZORPAY,
          providerMode: PAYMENT_PROVIDER_MODE.TEST,
          gatewayOrderStatus: GATEWAY_ORDER_STATUS.NOT_STARTED,
          amount: checkout.pricing.totalAmount,
          currency: checkout.pricing.currency,
          attemptNumber: 1,
          status: PAYMENT_STATUS.PENDING,
          statusHistory: [
            {
              status: PAYMENT_STATUS.PENDING,
              note: "Awaiting gateway order initialization",
            },
          ],
        });

        await payment.save({ session });

        return {
          order: order.toObject(),
          payment: payment.toObject(),
          isExistingOrder: false,
        };
      }, TRANSACTION_OPTIONS);

      // Test mode: external call after transaction commit

      const initializedPayment = await initializeGatewayOrder({
        order: result.order,
        payment: result.payment,
        userId,
      });

      return {
        ...result,
        payment: initializedPayment,
      };
    } catch (error) {
      if (error.code === 11000) {
        const existingOrder = await findExistingOrder(userId, idempotencyKey);

        const validatedOrder = validateExistingOrderRequest(
          existingOrder,
          requestHash,
        );

        if (validatedOrder) {
          const payment = await getExistingPayment(validatedOrder._id, userId);

          const initializedPayment = await initializeGatewayOrder({
            order: validatedOrder,
            payment,
            userId,
          });

          return {
            order: validatedOrder,
            payment: initializedPayment,
            isExistingOrder: true,
          };
        }

        if (
          error.keyPattern?.user === 1 &&
          Object.keys(error.keyPattern).length === 1
        ) {
          throw createOrderError(
            "You already have a pending payment. Please resolve it before placing another online order.",
            409,
            ORDER_ERROR_CODES.ACTIVE_RESERVATION_EXISTS,
          );
        }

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
