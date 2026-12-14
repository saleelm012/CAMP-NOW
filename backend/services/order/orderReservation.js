import Order from "../../models/Order.js";

import {
  PAYMENT_METHOD,
  INVENTORY_STATUS,
} from "../../constants/orderConstants.js";

import { ORDER_ERROR_CODES } from "../../constants/orderErrorCodes.js";

import { createOrderError } from "./orderValidation.js";

// Find Existing Reservation

export const findExistingReservation = async (userId, session = null) => {
  return Order.findOne({
    user: userId,

    paymentMethod: PAYMENT_METHOD.RAZORPAY,

    inventoryStatus: INVENTORY_STATUS.RESERVED,
  })
    .session(session)
    .lean();
};

// Validate Existing Reservation

export const validateExistingReservation = async (userId, session = null) => {
  const existingReservation = await findExistingReservation(userId, session);

  if (!existingReservation) {
    return;
  }

  throw createOrderError(
    "You already have a pending payment. Please resolve it before placing another online order.",
    409,
    ORDER_ERROR_CODES.ACTIVE_RESERVATION_EXISTS,
  );
};
