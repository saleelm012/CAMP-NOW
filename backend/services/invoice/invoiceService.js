import mongoose from "mongoose";

import Order from "../../models/Order.js";
import Payment from "../../models/Payment.js";

import { INVOICE_PREFIX } from "../../constants/invoiceConstants.js";
import { isInvoiceEligible } from "./invoiceValidation.js";

export const getCustomerInvoiceData = async ({ userId, orderId }) => {
  if (!mongoose.isObjectIdOrHexString(orderId)) {
    const error = new Error("Invalid order ID");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  })
    .select(
      `
        orderId
        customer
        items
        deliveryAddress
        pricing
        paymentMethod
        paymentStatus
        orderStatus
        deliveredAt
        createdAt
      `,
    )
    .lean();

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (!isInvoiceEligible(order)) {
    const error = new Error("Invoice is not available for this order");
    error.statusCode = 409;
    throw error;
  }

  // Identify Online Payment Provider

  let paymentProviderMode = null;

  if (order.paymentMethod === "RAZORPAY") {
    const payments = await Payment.find({
      order: order._id,
      user: userId,
      method: "RAZORPAY",
      status: order.paymentStatus,
    })
      .select("providerMode -_id")
      .limit(2)
      .lean();

    if (payments.length === 1) {
      paymentProviderMode = payments[0].providerMode ?? null;
    }
  }

  return {
    invoiceNumber: `${INVOICE_PREFIX}-${order.orderId}`,
    invoiceDate: order.deliveredAt,
    orderNumber: order.orderId,
    orderDate: order.createdAt,
    customer: order.customer,
    deliveryAddress: order.deliveryAddress,
    items: order.items,
    pricing: order.pricing,
    paymentMethod: order.paymentMethod,
    paymentProviderMode,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
  };
};
