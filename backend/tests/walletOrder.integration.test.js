import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";

import generateOrderId from "../utils/generateOrderId.js";

import { generateRequestHash } from "../services/order/orderIdempotency.js";

import { reserveOrderStock } from "../services/order/orderInventory.js";

import { getCustomerSnapshot } from "../services/order/orderHelpers.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

import { ORDER_ERROR_CODES } from "../constants/orderErrorCodes.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { MongoMemoryReplSet } from "mongodb-memory-server";

import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Address from "../models/Address.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Wallet from "../models/Wallet.js";
import WalletTransaction from "../models/WalletTransaction.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  REFUND_STATUS,
} from "../constants/orderConstants.js";

import {
  WALLET_TRANSACTION_TYPE,
  WALLET_TRANSACTION_SOURCE,
} from "../constants/walletConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../constants/refundConstants.js";

process.env.NODE_ENV = "test";
process.env.PAYMENT_MODE = "test";

const { createWalletOrder } = await import("../services/walletOrderService.js");

const { getCheckoutSummary } = await import("../services/checkoutService.js");

const { cancelCustomerOrder } =
  await import("../services/order/orderCancellationService.js");

const TEST_DB_NAME = "camp_nou_wallet_order_test";

let replicaSet;

const models = [
  User,
  Category,
  Product,
  Address,
  Cart,
  Order,
  Payment,
  Wallet,
  WalletTransaction,
];

// Setup Test Database

before(async () => {
  replicaSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: "wiredTiger",
    },
  });

  await mongoose.connect(replicaSet.getUri(), {
    dbName: TEST_DB_NAME,
  });

  await Promise.all(models.map((model) => model.init()));
});

// Clear Test Database

beforeEach(async () => {
  assert.equal(mongoose.connection.name, TEST_DB_NAME);

  for (const model of [...models].reverse()) {
    await model.deleteMany({});
  }
});

// Close Test Database

after(async () => {
  await mongoose.disconnect();

  if (replicaSet) {
    await replicaSet.stop();
  }
});

// Create Wallet Order Test Fixture

const createFixture = async ({
  walletBalance = 1000000,
  stock = 10,
  quantity = 2,
} = {}) => {
  // Create Customer

  const user = await User.create({
    name: "Test Customer",
    email: "wallet-test@example.com",
    password: "test-password-only",
    phone: "9000000000",
    role: "user",
    isActive: true,
    isEmailVerified: true,
  });

  // Create Category

  const category = await Category.create({
    name: "Football Jerseys",
    description: "Test category",
    isActive: true,
    isDeleted: false,
  });

  // Create Product

  const product = await Product.create({
    name: "Test Football Jersey",
    description: "Wallet order test product",

    category: category._id,

    price: 1000,

    images: [
      {
        url: "https://example.com/jersey.jpg",
        publicId: "test-jersey",
      },
    ],

    variants: [
      {
        color: "blue",
        colorCode: "#0000FF",
        size: "M",
        stock,
        images: [],
      },
    ],

    isPublished: true,
    isDeleted: false,
  });

  const variantId = product.variants[0]._id;

  // Create Delivery Address

  const address = await Address.create({
    userId: user._id,
    fullName: user.name,
    phone: user.phone,
    addressLine1: "Test Address",
    city: "Malappuram",
    state: "Kerala",
    pincode: "676505",
    country: "India",
    addressType: "Home",
    isDefault: true,
  });

  // Create Customer Cart

  await Cart.create({
    user: user._id,

    items: [
      {
        product: product._id,
        variantId,
        quantity,
      },
    ],
  });

  // Create Simulated Wallet Balance

  await Wallet.create({
    user: user._id,
    balance: walletBalance,
    currency: "INR",
  });

  // Generate Actual Checkout Summary

  const checkout = await getCheckoutSummary(user._id, address._id);

  // Prepare Order Request

  const request = {
    userId: user._id,
    addressId: address._id,

    paymentMethod: PAYMENT_METHOD.WALLET,

    idempotencyKey: randomUUID(),

    checkoutFingerprint: checkout.checkoutFingerprint,
  };

  return {
    user,
    product,
    variantId,
    address,
    checkout,
    request,
    walletBalance,
    stock,
    quantity,
  };
};

// Get Current Database State

const getDatabaseState = async (fixture) => {
  const userId = fixture.user._id;

  const wallet = await Wallet.findOne({
    user: userId,
  }).lean();

  const product = await Product.findById(fixture.product._id).lean();

  const variant = product.variants.find(
    (item) => String(item._id) === String(fixture.variantId),
  );

  const cart = await Cart.findOne({
    user: userId,
  }).lean();

  const orders = await Order.find({
    user: userId,
  }).lean();

  const payments = await Payment.find({
    user: userId,
  }).lean();

  const transactions = await WalletTransaction.find({
    user: userId,
  }).lean();

  return {
    balance: wallet?.balance ?? 0,
    stock: variant.stock,
    cartItems: cart?.items ?? [],
    orders,
    payments,
    transactions,
  };
};

// Verify Failed Order Did Not Change Database

const assertUnchangedState = async (fixture) => {
  const state = await getDatabaseState(fixture);

  assert.equal(state.balance, fixture.walletBalance);

  assert.equal(state.stock, fixture.stock);

  assert.equal(state.cartItems.length, 1);

  assert.equal(state.cartItems[0].quantity, fixture.quantity);

  assert.equal(state.orders.length, 0);

  assert.equal(state.payments.length, 0);

  assert.equal(state.transactions.length, 0);
};

// Test 1: Successful Wallet Order

test("Should place a successful wallet order", async () => {
  const fixture = await createFixture();

  const result = await createWalletOrder(fixture.request);

  assert.equal(result.isExistingOrder, false);

  assert.ok(result.order._id);

  assert.equal(result.order.paymentMethod, PAYMENT_METHOD.WALLET);

  assert.equal(result.order.orderStatus, ORDER_STATUS.CONFIRMED);

  assert.equal(result.order.paymentStatus, PAYMENT_STATUS.PAID);

  assert.equal(result.order.inventoryStatus, INVENTORY_STATUS.DEDUCTED);

  assert.equal(result.order.reservationExpiresAt, null);

  const state = await getDatabaseState(fixture);

  assert.equal(state.orders.length, 1);

  assert.equal(state.payments.length, 1);
});

// Test 2: Correct Wallet Deduction

test("Should deduct the exact checkout amount from wallet", async () => {
  const fixture = await createFixture();

  await createWalletOrder(fixture.request);

  const state = await getDatabaseState(fixture);

  const amount = fixture.checkout.pricing.totalAmount;

  assert.equal(state.balance, fixture.walletBalance - amount);

  assert.equal(state.transactions.length, 1);

  const transaction = state.transactions[0];

  assert.equal(transaction.type, WALLET_TRANSACTION_TYPE.DEBIT);

  assert.equal(transaction.source, WALLET_TRANSACTION_SOURCE.PURCHASE);

  assert.equal(transaction.amount, amount);

  assert.equal(transaction.balanceBefore, fixture.walletBalance);

  assert.equal(transaction.balanceAfter, fixture.walletBalance - amount);

  assert.equal(String(transaction.order), String(state.orders[0]._id));
});

// Test 3: Stock Deduction and Cart Clearing

test("Should deduct stock and clear purchased cart items", async () => {
  const fixture = await createFixture();

  await createWalletOrder(fixture.request);

  const state = await getDatabaseState(fixture);

  assert.equal(state.stock, fixture.stock - fixture.quantity);

  assert.equal(state.cartItems.length, 0);
});

// Test 4: Correct Payment Record

test("Should create a paid wallet payment record", async () => {
  const fixture = await createFixture();

  const result = await createWalletOrder(fixture.request);

  const state = await getDatabaseState(fixture);

  assert.equal(state.payments.length, 1);

  const payment = state.payments[0];

  assert.equal(String(payment.order), String(result.order._id));

  assert.equal(String(payment.user), String(fixture.user._id));

  assert.equal(payment.method, PAYMENT_METHOD.WALLET);

  assert.equal(payment.status, PAYMENT_STATUS.PAID);

  assert.equal(payment.amount, fixture.checkout.pricing.totalAmount);

  assert.equal(payment.currency, "INR");

  assert.equal(payment.attemptNumber, 1);

  assert.ok(payment.paidAt);

  assert.ok(!payment.razorpayOrderId);

  assert.ok(!payment.razorpayPaymentId);
});

// Test 5: Insufficient Wallet Balance

test("Should reject orders with insufficient wallet balance", async () => {
  const fixture = await createFixture({
    walletBalance: 1,
  });

  await assert.rejects(() => createWalletOrder(fixture.request), {
    statusCode: 400,
    message: "Insufficient wallet balance",
  });

  await assertUnchangedState(fixture);
});

// Test 6: Exact Wallet Balance

test("Should allow payment using the exact available wallet balance", async () => {
  const fixture = await createFixture();

  const amount = fixture.checkout.pricing.totalAmount;

  await Wallet.updateOne(
    {
      user: fixture.user._id,
    },
    {
      $set: {
        balance: amount,
      },
    },
  );

  await createWalletOrder(fixture.request);

  const state = await getDatabaseState(fixture);

  assert.equal(state.balance, 0);

  assert.equal(state.orders.length, 1);

  assert.equal(state.transactions.length, 1);
});

// Test 7: Duplicate Order Prevention

test("Should prevent duplicate wallet orders using the same idempotency key", async () => {
  const fixture = await createFixture();

  const firstResult = await createWalletOrder(fixture.request);

  const secondResult = await createWalletOrder(fixture.request);

  assert.equal(firstResult.isExistingOrder, false);

  assert.equal(secondResult.isExistingOrder, true);

  assert.equal(String(firstResult.order._id), String(secondResult.order._id));

  const state = await getDatabaseState(fixture);

  assert.equal(state.orders.length, 1);

  assert.equal(state.payments.length, 1);

  assert.equal(state.transactions.length, 1);

  assert.equal(
    state.balance,
    fixture.walletBalance - fixture.checkout.pricing.totalAmount,
  );

  assert.equal(state.stock, fixture.stock - fixture.quantity);
});

// Test 8: Concurrent Duplicate Orders

test("Should prevent concurrent duplicate wallet orders", async () => {
  const fixture = await createFixture();

  const results = await Promise.all([
    createWalletOrder(fixture.request),
    createWalletOrder(fixture.request),
  ]);

  assert.equal(String(results[0].order._id), String(results[1].order._id));

  const newOrders = results.filter((result) => !result.isExistingOrder);

  assert.equal(newOrders.length, 1);

  const state = await getDatabaseState(fixture);

  assert.equal(state.orders.length, 1);

  assert.equal(state.payments.length, 1);

  assert.equal(state.transactions.length, 1);

  assert.equal(
    state.balance,
    fixture.walletBalance - fixture.checkout.pricing.totalAmount,
  );

  assert.equal(state.stock, fixture.stock - fixture.quantity);
});

// Test 9: Concurrent Different Order Requests

test("Should prevent multiple purchases of the same cart during concurrent requests", async () => {
  const fixture = await createFixture();

  const secondRequest = {
    ...fixture.request,
    idempotencyKey: randomUUID(),
  };

  const results = await Promise.allSettled([
    createWalletOrder(fixture.request),
    createWalletOrder(secondRequest),
  ]);

  const successfulOrders = results.filter(
    (result) => result.status === "fulfilled",
  );

  const failedOrders = results.filter((result) => result.status === "rejected");

  assert.equal(successfulOrders.length, 1);

  assert.equal(failedOrders.length, 1);

  assert.ok([400, 409].includes(failedOrders[0].reason.statusCode));

  const state = await getDatabaseState(fixture);

  assert.equal(state.orders.length, 1);

  assert.equal(state.payments.length, 1);

  assert.equal(state.transactions.length, 1);

  assert.equal(
    state.balance,
    fixture.walletBalance - fixture.checkout.pricing.totalAmount,
  );

  assert.equal(state.stock, fixture.stock - fixture.quantity);

  assert.equal(state.cartItems.length, 0);
});

// Test 10: Checkout Fingerprint Validation

test("Should reject orders with an outdated checkout fingerprint", async () => {
  const fixture = await createFixture();

  await assert.rejects(
    () =>
      createWalletOrder({
        ...fixture.request,
        checkoutFingerprint: "0".repeat(64),
      }),
    {
      statusCode: 409,
    },
  );

  await assertUnchangedState(fixture);
});

// Test 11: Insufficient Product Stock

test("Should reject wallet orders when product stock becomes insufficient", async () => {
  const fixture = await createFixture();

  await Product.updateOne(
    {
      _id: fixture.product._id,
      "variants._id": fixture.variantId,
    },
    {
      $set: {
        "variants.$.stock": 1,
      },
    },
  );

  await assert.rejects(
    () => createWalletOrder(fixture.request),
    (error) => [400, 409].includes(error.statusCode),
  );

  const state = await getDatabaseState(fixture);

  assert.equal(state.balance, fixture.walletBalance);

  assert.equal(state.stock, 1);

  assert.equal(state.orders.length, 0);

  assert.equal(state.payments.length, 0);

  assert.equal(state.transactions.length, 0);

  assert.equal(state.cartItems.length, 1);
});

// Test 12: Complete Transaction Rollback

test("Should roll back the entire wallet order when payment saving fails", async (t) => {
  const fixture = await createFixture();

  t.mock.method(Payment.prototype, "save", async () => {
    throw new Error("Simulated payment saving failure");
  });

  await assert.rejects(() => createWalletOrder(fixture.request), {
    message: "Simulated payment saving failure",
  });

  await assertUnchangedState(fixture);
});

// Test 13: Active Online Reservation Protection

test("Should reject wallet orders while an online payment reservation is active", async () => {
  const fixture = await createFixture();

  const userId = fixture.user._id;

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const customer = await getCustomerSnapshot(userId, session);

      const requestHash = generateRequestHash({
        userId,
        addressId: fixture.address._id,
        paymentMethod: PAYMENT_METHOD.RAZORPAY,
        checkoutFingerprint: fixture.checkout.checkoutFingerprint,
      });

      // Reserve Product Stock

      await reserveOrderStock(fixture.checkout.items, session);

      // Create Pending Online Order

      const order = new Order({
        orderId: generateOrderId(),

        user: userId,

        customer,

        items: fixture.checkout.items,

        deliveryAddress: fixture.checkout.deliveryAddress,

        pricing: fixture.checkout.pricing,

        paymentMethod: PAYMENT_METHOD.RAZORPAY,

        paymentStatus: PAYMENT_STATUS.PENDING,

        orderStatus: ORDER_STATUS.PENDING,

        inventoryStatus: INVENTORY_STATUS.RESERVED,

        reservationExpiresAt: new Date(Date.now() + 5 * 60 * 1000),

        idempotencyKey: randomUUID(),

        requestHash,

        statusHistory: [
          {
            status: ORDER_STATUS.PENDING,
            changedBy: userId,
            note: "Test online payment reservation",
          },
        ],
      });

      await order.save({ session });

      // Create Pending Test Payment

      const payment = new Payment({
        order: order._id,

        user: userId,

        method: PAYMENT_METHOD.RAZORPAY,

        providerMode: PAYMENT_PROVIDER_MODE.TEST,

        gatewayOrderStatus: GATEWAY_ORDER_STATUS.NOT_STARTED,

        amount: fixture.checkout.pricing.totalAmount,

        currency: fixture.checkout.pricing.currency,

        attemptNumber: 1,

        status: PAYMENT_STATUS.PENDING,

        statusHistory: [
          {
            status: PAYMENT_STATUS.PENDING,
            note: "Test payment reservation",
          },
        ],
      });

      await payment.save({ session });
    });
  } finally {
    await session.endSession();
  }

  // Capture Database State Before Wallet Attempt

  const beforeState = await getDatabaseState(fixture);

  assert.equal(beforeState.orders.length, 1);

  assert.equal(beforeState.payments.length, 1);

  assert.equal(beforeState.stock, fixture.stock - fixture.quantity);

  // Attempt Wallet Payment

  await assert.rejects(() => createWalletOrder(fixture.request), {
    statusCode: 409,
    errorCode: ORDER_ERROR_CODES.ACTIVE_RESERVATION_EXISTS,
  });

  // Verify Database Remains Unchanged

  const afterState = await getDatabaseState(fixture);

  assert.deepEqual(afterState, beforeState);

  assert.equal(afterState.balance, fixture.walletBalance);

  assert.equal(afterState.transactions.length, 0);

  assert.equal(afterState.cartItems.length, 1);

  assert.equal(afterState.orders[0].orderStatus, ORDER_STATUS.PENDING);

  assert.equal(afterState.orders[0].inventoryStatus, INVENTORY_STATUS.RESERVED);

  assert.equal(afterState.payments[0].status, PAYMENT_STATUS.PENDING);
});
// Wallet Cancellation Fixtures
const createCancellationFixture = async () => {
  const fixture = await createFixture();
  const { order } = await createWalletOrder(fixture.request);
  return {
    ...fixture,
    cancellationRequest: {
      userId: fixture.user._id,
      orderId: order._id,
      reason: "Test cancellation",
      refundMethod: REFUND_METHOD.WALLET,
    },
  };
};

const assertRefundedState = async (fixture) => {
  const state = await getDatabaseState(fixture);
  assert.equal(state.balance, fixture.walletBalance);
  assert.equal(state.stock, fixture.stock);
  assert.equal(state.cartItems.length, 0);
  assert.equal(state.orders.length, 1);
  assert.equal(state.payments.length, 1);
  assert.equal(state.transactions.length, 2);
  assert.equal(state.orders[0].orderStatus, ORDER_STATUS.CANCELLED);
  assert.equal(state.orders[0].paymentStatus, PAYMENT_STATUS.REFUNDED);
  assert.equal(state.orders[0].inventoryStatus, INVENTORY_STATUS.RESTORED);
  assert.equal(state.payments[0].status, PAYMENT_STATUS.REFUNDED);
  assert.equal(state.payments[0].refund.status, REFUND_STATUS.PROCESSED);
  assert.equal(
    state.transactions.filter((t) => t.type === WALLET_TRANSACTION_TYPE.CREDIT)
      .length,
    1,
  );
  return state;
};

// Test 14: Successful Cancellation
test("Should cancel a confirmed wallet order", async () => {
  const fixture = await createCancellationFixture();
  const result = await cancelCustomerOrder(fixture.cancellationRequest);
  assert.equal(result.isAlreadyCancelled, false);
  assert.equal(
    String(result.orderId),
    String(fixture.cancellationRequest.orderId),
  );
  assert.equal(result.orderStatus, ORDER_STATUS.CANCELLED);
  assert.equal(result.paymentStatus, PAYMENT_STATUS.REFUNDED);
  assert.equal(result.refundPreference, REFUND_METHOD.WALLET);
  await assertRefundedState(fixture);
});

// Test 15: Exact Refund Amount
test("Should credit the exact purchase amount to the wallet", async () => {
  const fixture = await createCancellationFixture();
  const before = await getDatabaseState(fixture);
  const result = await cancelCustomerOrder(fixture.cancellationRequest);
  const after = await assertRefundedState(fixture);
  assert.equal(result.refundAmount, fixture.checkout.pricing.totalAmount);
  assert.equal(after.balance - before.balance, result.refundAmount);
});

// Test 16: Stock Restoration
test("Should restore wallet order stock exactly once", async () => {
  const fixture = await createCancellationFixture();
  const before = await getDatabaseState(fixture);
  await cancelCustomerOrder(fixture.cancellationRequest);
  const after = await assertRefundedState(fixture);
  assert.equal(after.stock - before.stock, fixture.quantity);
});

// Test 17: Refund Ledger
test("Should create a matching wallet refund ledger entry", async () => {
  const fixture = await createCancellationFixture();
  await cancelCustomerOrder(fixture.cancellationRequest);
  const state = await assertRefundedState(fixture);
  const credit = state.transactions.find(
    (t) => t.type === WALLET_TRANSACTION_TYPE.CREDIT,
  );
  const amount = fixture.checkout.pricing.totalAmount;
  assert.equal(credit.source, WALLET_TRANSACTION_SOURCE.REFUND);
  assert.equal(credit.amount, amount);
  assert.equal(
    credit.referenceId,
    `refund:${fixture.cancellationRequest.orderId}`,
  );
  assert.equal(
    String(credit.order),
    String(fixture.cancellationRequest.orderId),
  );
  assert.equal(credit.balanceBefore, fixture.walletBalance - amount);
  assert.equal(credit.balanceAfter, fixture.walletBalance);
});

// Test 18: Refund Metadata
test("Should persist completed wallet refund metadata", async () => {
  const fixture = await createCancellationFixture();
  await cancelCustomerOrder(fixture.cancellationRequest);
  const state = await assertRefundedState(fixture);
  const { refund, statusHistory } = state.payments[0];
  assert.equal(refund.method, REFUND_METHOD.WALLET);
  assert.equal(refund.requestState, REFUND_REQUEST_STATE.COMPLETED);
  assert.equal(refund.amount, fixture.checkout.pricing.totalAmount);
  assert.ok(refund.requestId);
  assert.ok(refund.requestedAt instanceof Date);
  assert.ok(refund.processedAt >= refund.requestedAt);
  assert.equal(state.orders[0].refundPreference.method, REFUND_METHOD.WALLET);
  assert.ok(
    statusHistory.some(
      (entry) => entry.status === PAYMENT_STATUS.REFUND_PENDING,
    ),
  );
  assert.equal(statusHistory.at(-1).status, PAYMENT_STATUS.REFUNDED);
});

// Test 19: Duplicate Cancellation
test("Should not refund or restore stock twice on repeated cancellation", async () => {
  const fixture = await createCancellationFixture();
  await cancelCustomerOrder(fixture.cancellationRequest);
  const before = await getDatabaseState(fixture);
  const result = await cancelCustomerOrder(fixture.cancellationRequest);
  assert.equal(result.isAlreadyCancelled, true);
  assert.deepEqual(await getDatabaseState(fixture), before);
  await assertRefundedState(fixture);
});

// Test 20: Concurrent Cancellation
test("Should process concurrent wallet cancellations only once", async () => {
  const fixture = await createCancellationFixture();
  const results = await Promise.all([
    cancelCustomerOrder(fixture.cancellationRequest),
    cancelCustomerOrder(fixture.cancellationRequest),
  ]);
  assert.equal(results.filter((r) => !r.isAlreadyCancelled).length, 1);
  assert.equal(results.filter((r) => r.isAlreadyCancelled).length, 1);
  await assertRefundedState(fixture);
});

// Test 21: Ownership
test("Should reject cancellation by another customer", async () => {
  const fixture = await createCancellationFixture();
  const other = await User.create({
    name: "Other Customer",
    email: "other@example.com",
    password: "test-password-only",
    phone: "9000000001",
    role: "user",
    isActive: true,
    isEmailVerified: true,
  });
  const before = await getDatabaseState(fixture);
  await assert.rejects(
    () =>
      cancelCustomerOrder({
        ...fixture.cancellationRequest,
        userId: other._id,
      }),
    { statusCode: 404, errorCode: ORDER_ERROR_CODES.ORDER_NOT_FOUND },
  );
  assert.deepEqual(await getDatabaseState(fixture), before);
});

// Test 22: Delivered Order
test("Should reject cancellation of a delivered wallet order", async () => {
  const fixture = await createCancellationFixture();
  await Order.updateOne(
    { _id: fixture.cancellationRequest.orderId },
    {
      $set: { orderStatus: ORDER_STATUS.DELIVERED, deliveredAt: new Date() },
    },
  );
  const before = await getDatabaseState(fixture);
  await assert.rejects(() => cancelCustomerOrder(fixture.cancellationRequest), {
    statusCode: 409,
    errorCode: ORDER_ERROR_CODES.ORDER_NOT_CANCELLABLE,
  });
  assert.deepEqual(await getDatabaseState(fixture), before);
});

// Test 23: Invalid Refund Destination
test("Should reject original-payment selection for wallet cancellation", async () => {
  const fixture = await createCancellationFixture();
  const before = await getDatabaseState(fixture);
  await assert.rejects(
    () =>
      cancelCustomerOrder({
        ...fixture.cancellationRequest,
        refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
      }),
    { statusCode: 409, errorCode: ORDER_ERROR_CODES.INVALID_PAYMENT_STATE },
  );
  assert.deepEqual(await getDatabaseState(fixture), before);
});

// Test 24: Complete Cancellation Rollback
test("Should roll back wallet refund and stock restoration when payment saving fails", async (t) => {
  const fixture = await createCancellationFixture();
  const before = await getDatabaseState(fixture);
  t.mock.method(Payment.prototype, "save", async () => {
    throw new Error("Simulated cancellation payment saving failure");
  });
  await assert.rejects(() => cancelCustomerOrder(fixture.cancellationRequest), {
    message: "Simulated cancellation payment saving failure",
  });
  assert.deepEqual(await getDatabaseState(fixture), before);
});

// Wallet Return Integration Tests
const { requestCustomerReturn } =
  await import("../services/order/orderReturnService.js");
const { reviewReturnRequest } =
  await import("../services/order/adminReturnService.js");
const { completeReturnRequest } =
  await import("../services/order/adminReturnCompletionService.js");

const createReturnFixture = async () => {
  const fixture = await createFixture();
  const { order } = await createWalletOrder(fixture.request);
  await Order.updateOne(
    { _id: order._id },
    {
      $set: { orderStatus: ORDER_STATUS.DELIVERED, deliveredAt: new Date() },
    },
  );
  const adminId = new mongoose.Types.ObjectId();
  return {
    ...fixture,
    returnRequest: {
      userId: fixture.user._id,
      orderId: order._id,
      reason: "Test return",
      refundMethod: REFUND_METHOD.WALLET,
    },
    adminId,
  };
};
const reviewWalletReturn = (f, status = "approved") =>
  reviewReturnRequest({
    orderId: f.returnRequest.orderId,
    adminId: f.adminId,
    status,
    adminNote: status === "rejected" ? "Test rejection" : "",
  });
const completeWalletReturn = (f, restoreStock = true) =>
  completeReturnRequest({
    orderId: f.returnRequest.orderId,
    adminId: f.adminId,
    productReceived: true,
    restoreStock,
    note: restoreStock ? "" : "Test damaged product",
  });
const approveWalletReturn = async (f) => {
  await requestCustomerReturn(f.returnRequest);
  await reviewWalletReturn(f);
};
const assertReturnedWallet = async (f, restoreStock = true) => {
  const state = await getDatabaseState(f);
  assert.equal(state.balance, f.walletBalance);
  assert.equal(state.stock, restoreStock ? f.stock : f.stock - f.quantity);
  assert.equal(state.cartItems.length, 0);
  assert.equal(state.orders.length, 1);
  assert.equal(state.payments.length, 1);
  assert.equal(state.orders[0].orderStatus, ORDER_STATUS.RETURNED);
  assert.equal(state.orders[0].returnRequest.status, "completed");
  assert.equal(state.orders[0].paymentStatus, PAYMENT_STATUS.REFUNDED);
  assert.equal(
    state.orders[0].inventoryStatus,
    restoreStock ? INVENTORY_STATUS.RESTORED : INVENTORY_STATUS.DEDUCTED,
  );
  const payment = state.payments[0];
  assert.equal(payment.status, PAYMENT_STATUS.REFUNDED);
  assert.equal(payment.refund.status, REFUND_STATUS.PROCESSED);
  assert.equal(payment.refund.method, REFUND_METHOD.WALLET);
  assert.equal(payment.refund.requestState, REFUND_REQUEST_STATE.COMPLETED);
  assert.equal(payment.refund.amount, f.checkout.pricing.totalAmount);
  assert.equal(state.transactions.length, 2);
  const credit = state.transactions.find(
    (t) => t.type === WALLET_TRANSACTION_TYPE.CREDIT,
  );
  assert.ok(credit);
  assert.equal(credit.source, WALLET_TRANSACTION_SOURCE.REFUND);
  assert.equal(credit.amount, payment.amount);
  assert.equal(credit.referenceId, `refund:${f.returnRequest.orderId}`);
  assert.equal(credit.balanceBefore, f.walletBalance - payment.amount);
  assert.equal(credit.balanceAfter, f.walletBalance);
};

test("Should request a wallet return without issuing credit", async () => {
  const f = await createReturnFixture();
  const before = await getDatabaseState(f);
  const result = await requestCustomerReturn(f.returnRequest);
  assert.equal(result.returnRequest.status, "requested");
  assert.equal(result.refundPreference.method, REFUND_METHOD.WALLET);
  const state = await getDatabaseState(f);
  assert.equal(state.balance, before.balance);
  assert.equal(state.stock, before.stock);
  assert.deepEqual(state.transactions, before.transactions);
});
test("Should approve wallet return without issuing credit", async () => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  const state = await getDatabaseState(f);
  assert.equal(state.orders[0].returnRequest.status, "approved");
  assert.equal(state.balance, f.walletBalance - f.checkout.pricing.totalAmount);
  assert.equal(state.transactions.length, 1);
});
test("Should reject wallet return without issuing credit", async () => {
  const f = await createReturnFixture();
  await requestCustomerReturn(f.returnRequest);
  await reviewWalletReturn(f, "rejected");
  const state = await getDatabaseState(f);
  assert.equal(state.orders[0].returnRequest.status, "rejected");
  assert.equal(state.transactions.length, 1);
  assert.equal(state.balance, f.walletBalance - f.checkout.pricing.totalAmount);
});
test("Should complete wallet return and automatically refund with stock restoration", async () => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  await completeWalletReturn(f);
  await assertReturnedWallet(f);
});
test("Should refund wallet return without restoring damaged stock", async () => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  await completeWalletReturn(f, false);
  await assertReturnedWallet(f, false);
});
test("Should prevent repeated wallet return completion", async () => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  await completeWalletReturn(f);
  const before = await getDatabaseState(f);
  await assert.rejects(() => completeWalletReturn(f), { statusCode: 409 });
  assert.deepEqual(await getDatabaseState(f), before);
});
test("Should prevent concurrent wallet return refunds", async () => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  const results = await Promise.allSettled([
    completeWalletReturn(f),
    completeWalletReturn(f),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  await assertReturnedWallet(f);
});
test("Should reject return from a different customer", async () => {
  const f = await createReturnFixture();
  const other = await User.create({
    name: "Other Customer",
    email: "other-return@example.com",
    password: "test-password-only",
    phone: "9000000001",
    role: "user",
    isActive: true,
    isEmailVerified: true,
  });
  const before = await getDatabaseState(f);
  await assert.rejects(
    () => requestCustomerReturn({ ...f.returnRequest, userId: other._id }),
    { statusCode: 404 },
  );
  assert.deepEqual(await getDatabaseState(f), before);
});
test("Should reject original payment refund preference for wallet return", async () => {
  const f = await createReturnFixture();
  const before = await getDatabaseState(f);
  await assert.rejects(
    () =>
      requestCustomerReturn({
        ...f.returnRequest,
        refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
      }),
    {
      statusCode: 400,
      message: "Wallet orders can only be refunded to wallet",
    },
  );
  assert.deepEqual(await getDatabaseState(f), before);
});
test("Should roll back wallet return when payment saving fails", async (t) => {
  const f = await createReturnFixture();
  await approveWalletReturn(f);
  const before = await getDatabaseState(f);
  t.mock.method(Payment.prototype, "save", async () => {
    throw new Error("Simulated return payment saving failure");
  });
  await assert.rejects(() => completeWalletReturn(f), {
    message: "Simulated return payment saving failure",
  });
  assert.deepEqual(await getDatabaseState(f), before);
});
