import { createHash } from "node:crypto";

import Order from "../../models/Order.js";

import { validateId } from "../cart/cartValidation.js";

import { createOrderError, validateIdempotencyKey } from "./orderValidation.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

// Generate Order Request Hash

export const generateRequestHash = ({
  userId,
  addressId,
  paymentMethod,
  checkoutFingerprint,
}) => {
  const requestData = {
    userId: String(userId).toLowerCase(),

    addressId: String(addressId).toLowerCase(),

    paymentMethod,

    checkoutFingerprint,
  };

  return createHash("sha256").update(JSON.stringify(requestData)).digest("hex");
};

// Find Existing Order

export const findExistingOrder = async (
  userId,
  idempotencyKey,
  session = null,
) => {
  return await Order.findOne({
    user: userId,

    idempotencyKey,
  })
    .session(session)
    .lean();
};

// Validate Existing Order Request

export const validateExistingOrderRequest = (existingOrder, requestHash) => {
  if (!existingOrder) {
    return null;
  }

  // Prevent Same Key With Different Request Data

  if (existingOrder.requestHash !== requestHash) {
    throw createOrderError(
      "Idempotency key has already been used for a different order request",
      409,
      ORDER_ERROR_CODES.IDEMPOTENCY_CONFLICT,
    );
  }

  // Return Previously Created Order

  return existingOrder;
};

// Recover Existing Order

export const recoverExistingOrder = async (userId, idempotencyKey) => {
  // Validate User ID

  try {
    validateId(userId, "user ID");
  } catch (error) {
    if (error.statusCode !== 400) {
      throw error;
    }

    throw createOrderError(
      error.message,
      400,
      ORDER_ERROR_CODES.INVALID_USER_ID,
    );
  }

  // Validate Idempotency Key

  validateIdempotencyKey(idempotencyKey);

  // Find Previously Created Order

  const order = await findExistingOrder(userId, idempotencyKey);

  // Return Recovery Result

  return {
    found: Boolean(order),

    order: order || null,
  };
};
