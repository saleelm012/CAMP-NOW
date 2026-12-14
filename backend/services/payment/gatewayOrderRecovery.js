import Payment from "../../models/Payment.js";

import paymentConfig from "../../config/payment.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../../constants/paymentGatewayConstants.js";

import { PAYMENT_STATUS } from "../../constants/orderConstants.js";

import { getRazorpayClient } from "./razorpayClient.js";

const PAGE_SIZE = 100;
const MAX_PAGES = 20;

// Validate Recovered Gateway Order

const isMatchingGatewayOrder = ({ gatewayOrder, amount, receipt }) => {
  return (
    gatewayOrder &&
    typeof gatewayOrder.id === "string" &&
    gatewayOrder.id.startsWith("order_") &&
    gatewayOrder.amount === amount &&
    gatewayOrder.currency === paymentConfig.currency &&
    gatewayOrder.receipt === receipt
  );
};

// Find Existing Gateway Order

const findExistingGatewayOrder = async ({ amount, receipt }) => {
  const gatewayClient = getRazorpayClient();

  const matchingOrders = new Map();

  for (let page = 0; page < MAX_PAGES; page++) {
    const response = await gatewayClient.fetchOrders({
      receipt,
      count: PAGE_SIZE,
      skip: page * PAGE_SIZE,
    });

    if (!Array.isArray(response?.items)) {
      throw new Error("Invalid gateway orders response");
    }

    for (const gatewayOrder of response.items) {
      if (
        isMatchingGatewayOrder({
          gatewayOrder,
          amount,
          receipt,
        })
      ) {
        matchingOrders.set(gatewayOrder.id, gatewayOrder);
      }
    }

    if (matchingOrders.size > 1) {
      throw new Error("Multiple matching gateway orders found");
    }

    if (response.items.length < PAGE_SIZE) {
      return matchingOrders.values().next().value || null;
    }
  }

  throw new Error("Gateway order search limit exceeded");
};

// Recover Existing Gateway Order

export const recoverGatewayOrder = async ({ order, payment, userId }) => {
  // Recovery is available only in Test Mode

  if (
    paymentConfig.mode !== PAYMENT_PROVIDER_MODE.TEST ||
    payment.providerMode !== PAYMENT_PROVIDER_MODE.TEST
  ) {
    return null;
  }

  // Recover pending payments only

  if (payment.status !== PAYMENT_STATUS.PENDING) {
    return null;
  }

  // Existing gateway order is already available

  if (
    payment.gatewayOrderStatus === GATEWAY_ORDER_STATUS.CREATED &&
    payment.razorpayOrderId
  ) {
    return payment;
  }

  // Recover uncertain gateway states only

  if (
    ![GATEWAY_ORDER_STATUS.CREATING, GATEWAY_ORDER_STATUS.UNKNOWN].includes(
      payment.gatewayOrderStatus,
    )
  ) {
    return null;
  }

  // Find existing Razorpay order

  const gatewayOrder = await findExistingGatewayOrder({
    amount: payment.amount,
    receipt: order.orderId,
  });

  if (!gatewayOrder) {
    return null;
  }

  // Atomically synchronize gateway order

  const recoveredPayment = await Payment.findOneAndUpdate(
    {
      _id: payment._id,
      order: order._id,
      user: userId,
      providerMode: PAYMENT_PROVIDER_MODE.TEST,
      status: PAYMENT_STATUS.PENDING,
      gatewayOrderStatus: {
        $in: [GATEWAY_ORDER_STATUS.CREATING, GATEWAY_ORDER_STATUS.UNKNOWN],
      },
      razorpayOrderId: { $exists: false },
    },
    {
      $set: {
        razorpayOrderId: gatewayOrder.id,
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

  if (recoveredPayment) {
    return recoveredPayment;
  }

  // Another request may have already synchronized it

  return await Payment.findOne({
    _id: payment._id,
    order: order._id,
    user: userId,
    providerMode: PAYMENT_PROVIDER_MODE.TEST,
    status: PAYMENT_STATUS.PENDING,
    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,
    razorpayOrderId: gatewayOrder.id,
  }).lean();
};
