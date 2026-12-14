import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";

import { releaseOrderStock } from "../services/order/orderInventory.js";
import { getRazorpayClient } from "../services/payment/razorpayClient.js";

const ORDER_ID = "6b1fbe306757d0feb8e5367e";
const PAYMENT_ID = "6b1fbe306757d0feb8e53681";

const APPLY = process.argv.includes("--apply");

const run = async () => {
  let session;

  try {
    if (
      !["development", "test"].includes(process.env.NODE_ENV) ||
      process.env.PAYMENT_MODE !== "test" ||
      !process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")
    ) {
      throw new Error("Only test environment is supported");
    }

    await connectDB();

    const order = await Order.findOne({
      _id: ORDER_ID,
      paymentMethod: "RAZORPAY",
      orderStatus: "pending",
      paymentStatus: "pending",
      inventoryStatus: "reserved",
      reservationExpiresAt: { $lte: new Date() },
    }).lean();

    if (!order) {
      throw new Error("Eligible expired order not found");
    }

    const paymentFilter = {
      _id: PAYMENT_ID,
      order: order._id,
      user: order.user,
      method: "RAZORPAY",
      providerMode: "test",
      attemptNumber: 1,
      status: "pending",
      gatewayOrderStatus: "unknown",
      razorpayOrderId: { $exists: false },
      razorpayPaymentId: { $exists: false },
      amount: order.pricing.totalAmount,
      currency: order.pricing.currency,
    };

    const payment = await Payment.findOne(paymentFilter).lean();

    if (!payment) {
      throw new Error("Eligible test payment not found");
    }

    const gateway = getRazorpayClient();

    const result = await gateway.fetchOrders({
      receipt: order.orderId,
      count: 100,
      skip: 0,
    });

    if (
      !Array.isArray(result?.items) ||
      result.count !== 0 ||
      result.items.length !== 0
    ) {
      throw new Error("Gateway order exists or response is uncertain");
    }

    if (!APPLY) {
      console.log("Dry run successful. No database changes.");
      return;
    }

    session = await mongoose.startSession();

    await session.withTransaction(
      async () => {
        const now = new Date();

        const reason =
          "Manual sandbox resolution after failed gateway initialization";

        const updatedOrder = await Order.findOneAndUpdate(
          {
            _id: order._id,
            user: order.user,
            paymentMethod: "RAZORPAY",
            orderStatus: "pending",
            paymentStatus: "pending",
            inventoryStatus: "reserved",
            reservationExpiresAt: { $lte: now },
            __v: order.__v,
          },
          {
            $set: {
              orderStatus: "cancelled",
              paymentStatus: "cancelled",
              inventoryStatus: "released",
              reservationExpiresAt: null,
              "cancellation.reason": reason,
              "cancellation.cancelledAt": now,
            },
            $push: {
              statusHistory: {
                status: "cancelled",
                note: reason,
                changedAt: now,
              },
            },
            $inc: { __v: 1 },
          },
          {
            session,
            returnDocument: "after",
            runValidators: true,
          },
        );

        if (!updatedOrder) {
          throw new Error("Order state changed");
        }

        const paymentResult = await Payment.updateOne(
          {
            ...paymentFilter,
            __v: payment.__v,
          },
          {
            $set: {
              status: "cancelled",
            },
            $push: {
              statusHistory: {
                status: "cancelled",
                note: reason,
                changedAt: now,
              },
            },
            $inc: { __v: 1 },
          },
          {
            session,
            runValidators: true,
          },
        );

        if (paymentResult.modifiedCount !== 1) {
          throw new Error("Payment state changed");
        }

        await releaseOrderStock(updatedOrder.items, session);
      },
      {
        readConcern: { level: "snapshot" },
        writeConcern: { w: "majority" },
        readPreference: "primary",
      },
    );

    console.log("Test reservation resolved successfully");
    console.log("Order status: cancelled");
    console.log("Payment status: cancelled");
    console.log("Inventory status: released");
    console.log("Reserved stock restored");
  } catch (error) {
    console.error(
      "Resolution failed:",
      error?.message || error?.error?.description || "Unknown error",
    );

    process.exitCode = 1;
  } finally {
    if (session) {
      await session.endSession();
    }

    await mongoose.disconnect();
  }
};

await run();
