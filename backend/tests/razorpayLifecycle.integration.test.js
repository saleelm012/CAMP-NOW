import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";

import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Address from "../models/Address.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import PaymentReconciliation from "../models/PaymentReconciliation.js";
import WebhookEvent from "../models/WebhookEvent.js";

import {
  ORDER_STATUS,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  INVENTORY_STATUS,
  REFUND_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../constants/refundConstants.js";

const DUMMY_RAZORPAY_KEY_ID = "rzp_test_dummyLifecycle01";
const DUMMY_RAZORPAY_KEY_SECRET = "dummy_razorpay_lifecycle_test_secret_only";
const DUMMY_RAZORPAY_WEBHOOK_SECRET = "dummy_razorpay_webhook_test_secret_only";

const previousEnv = {
  NODE_ENV: process.env.NODE_ENV,
  PAYMENT_MODE: process.env.PAYMENT_MODE,
  PAYMENT_CURRENCY: process.env.PAYMENT_CURRENCY,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
  WALLET_REFUND_ENABLED: process.env.WALLET_REFUND_ENABLED,
};

process.env.NODE_ENV = "test";
process.env.PAYMENT_MODE = "test";
process.env.PAYMENT_CURRENCY = "INR";
process.env.RAZORPAY_KEY_ID = DUMMY_RAZORPAY_KEY_ID;
process.env.RAZORPAY_KEY_SECRET = DUMMY_RAZORPAY_KEY_SECRET;
process.env.RAZORPAY_WEBHOOK_SECRET = DUMMY_RAZORPAY_WEBHOOK_SECRET;
process.env.WALLET_REFUND_ENABLED = "true";

const { getCheckoutSummary } = await import("../services/checkoutService.js");
const { createOnlineOrder } = await import("../services/onlineOrderService.js");
const { verifyTestPayment } =
  await import("../services/payment/testPaymentVerificationService.js");
const { recoverTestPayment } =
  await import("../services/payment/testPaymentRecoveryService.js");
const { getOnlinePaymentStatus } =
  await import("../services/payment/onlinePaymentStatusService.js");
const { cancelPendingTestReservation } =
  await import("../services/payment/testReservationExpiryService.js");
const { cancelCustomerOrder } =
  await import("../services/order/orderCancellationService.js");
const { processOrderRefund } =
  await import("../services/payment/adminRefundService.js");
const { setTestGatewayClient } =
  await import("../services/payment/razorpayClient.js");

const TEST_DB_NAME = "camp_nou_razorpay_lifecycle_test";

let replicaSet;

const models = [
  User,
  Category,
  Product,
  Address,
  Cart,
  Order,
  Payment,
  PaymentReconciliation,
  WebhookEvent,
];

const signTestPayment = ({ razorpayOrderId, razorpayPaymentId }) => {
  assert.equal(process.env.RAZORPAY_KEY_ID, DUMMY_RAZORPAY_KEY_ID);
  assert.equal(process.env.RAZORPAY_KEY_SECRET, DUMMY_RAZORPAY_KEY_SECRET);

  return createHmac("sha256", DUMMY_RAZORPAY_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
};

const installUnstubbedGatewayGuard = () => {
  setTestGatewayClient({
    createOrder: async () => {
      throw new Error("Unexpected unstubbed createOrder call");
    },
    fetchPayment: async () => {
      throw new Error("Unexpected unstubbed fetchPayment call");
    },
    fetchOrders: async () => {
      throw new Error("Unexpected unstubbed fetchOrders call");
    },
    fetchOrderPayments: async () => {
      throw new Error("Unexpected unstubbed fetchOrderPayments call");
    },
    createRefund: async () => {
      throw new Error("Unexpected unstubbed createRefund call");
    },
    fetchRefund: async () => {
      throw new Error("Unexpected unstubbed fetchRefund call");
    },
  });
};

const createStubGateway = (overrides = {}) => {
  const client = {
    createOrder: async ({ amount, currency, receipt }) => ({
      id: `order_stub_${randomUUID().replace(/-/g, "").slice(0, 14)}`,
      amount,
      currency,
      receipt,
    }),
    fetchPayment: async () => {
      throw new Error("Unexpected fetchPayment call");
    },
    fetchOrders: async () => ({ items: [] }),
    fetchOrderPayments: async () => ({ count: 0, items: [] }),
    createRefund: async () => {
      throw new Error("Unexpected createRefund call");
    },
    fetchRefund: async () => {
      throw new Error("Unexpected fetchRefund call");
    },
    ...overrides,
  };

  setTestGatewayClient(client);
  return client;
};

const createFixture = async ({ stock = 10, quantity = 2 } = {}) => {
  const user = await User.create({
    name: "Test Customer",
    email: `razorpay-${randomUUID().slice(0, 8)}@example.com`,
    password: "test-password-only",
    phone: "9000000000",
    role: "user",
    isActive: true,
    isEmailVerified: true,
  });

  const admin = await User.create({
    name: "Test Admin",
    email: `admin-${randomUUID().slice(0, 8)}@example.com`,
    password: "test-password-only",
    phone: "9000000001",
    role: "admin",
    isActive: true,
    isEmailVerified: true,
  });

  const category = await Category.create({
    name: `Jerseys-${randomUUID().slice(0, 6)}`,
    description: "Test category",
    isActive: true,
    isDeleted: false,
  });

  const product = await Product.create({
    name: "Camp Nou Matchday Jersey",
    description: "Razorpay lifecycle test product",
    category: category._id,
    price: 1500,
    images: [
      {
        url: "https://example.com/jersey.jpg",
        publicId: "test-jersey",
      },
    ],
    variants: [
      {
        color: "crimson",
        colorCode: "#8B1D2C",
        size: "L",
        stock,
        images: [],
      },
    ],
    isPublished: true,
    isDeleted: false,
  });

  const variantId = product.variants[0]._id;

  const address = await Address.create({
    userId: user._id,
    fullName: user.name,
    phone: user.phone,
    addressLine1: "Camp Nou Test Street",
    city: "Kochi",
    state: "Kerala",
    pincode: "682001",
    country: "India",
    addressType: "Home",
    isDefault: true,
  });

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

  const checkout = await getCheckoutSummary(user._id, address._id);

  return {
    user,
    admin,
    product,
    variantId,
    address,
    checkout,
    stock,
    quantity,
    request: {
      userId: user._id,
      addressId: address._id,
      paymentMethod: PAYMENT_METHOD.RAZORPAY,
      idempotencyKey: randomUUID(),
      checkoutFingerprint: checkout.checkoutFingerprint,
    },
  };
};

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

beforeEach(async () => {
  assert.equal(mongoose.connection.name, TEST_DB_NAME);
  installUnstubbedGatewayGuard();

  for (const model of [...models].reverse()) {
    await model.deleteMany({});
  }
});

after(async () => {
  setTestGatewayClient(null);

  for (const [key, value] of Object.entries(previousEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  await mongoose.disconnect();

  if (replicaSet) {
    await replicaSet.stop();
  }
});

test("1. Successful payment verification confirms order, deducts stock, and clears cart", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 10, quantity: 2 });
  const stubbedOrderId = "order_TestSuccess001";
  const stubbedPaymentId = "pay_TestSuccess001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchPayment: async (paymentId) => {
      assert.equal(paymentId, stubbedPaymentId);
      return {
        id: stubbedPaymentId,
        order_id: stubbedOrderId,
        status: "captured",
        captured: true,
        amount: fixture.checkout.pricing.totalAmount,
        currency: "INR",
      };
    },
  });

  const { order, payment } = await createOnlineOrder(fixture.request);

  assert.equal(order.orderStatus, ORDER_STATUS.PENDING);
  assert.equal(order.paymentStatus, PAYMENT_STATUS.PENDING);
  assert.equal(order.inventoryStatus, INVENTORY_STATUS.RESERVED);
  assert.equal(payment.razorpayOrderId, stubbedOrderId);

  const reservedProduct = await Product.findById(fixture.product._id).lean();
  assert.equal(reservedProduct.variants[0].stock, 8);

  const signature = signTestPayment({
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: stubbedPaymentId,
  });

  const verification = await verifyTestPayment({
    orderId: String(order._id),
    userId: String(fixture.user._id),
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: stubbedPaymentId,
    razorpaySignature: signature,
  });

  assert.equal(verification.success, true);
  assert.equal(verification.requiresReview, false);
  assert.equal(verification.alreadyVerified, false);

  const [savedOrder, savedPayment, savedCart] = await Promise.all([
    Order.findById(order._id).lean(),
    Payment.findById(payment._id).lean(),
    Cart.findOne({ user: fixture.user._id }).lean(),
  ]);

  assert.equal(savedOrder.orderStatus, ORDER_STATUS.CONFIRMED);
  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.PAID);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.DEDUCTED);
  assert.equal(savedOrder.reservationExpiresAt, null);

  assert.equal(savedPayment.status, PAYMENT_STATUS.PAID);
  assert.equal(savedPayment.razorpayPaymentId, stubbedPaymentId);
  assert.ok(savedPayment.verifiedAt);
  assert.ok(savedPayment.paidAt);
  assert.equal(savedCart.items.length, 0);
});

test("2. Failed payment rejects confirmation and keeps reservation resumable", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 6, quantity: 1 });
  const stubbedOrderId = "order_TestFailed001";
  const failedPaymentId = "pay_TestFailed001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchPayment: async () => ({
      id: failedPaymentId,
      order_id: stubbedOrderId,
      status: "failed",
      captured: false,
      amount: fixture.checkout.pricing.totalAmount,
      currency: "INR",
    }),
    fetchOrderPayments: async () => ({
      count: 1,
      items: [
        {
          id: failedPaymentId,
          order_id: stubbedOrderId,
          status: "failed",
          captured: false,
          amount: fixture.checkout.pricing.totalAmount,
          currency: "INR",
        },
      ],
    }),
  });

  const { order } = await createOnlineOrder(fixture.request);

  const signature = signTestPayment({
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: failedPaymentId,
  });

  await assert.rejects(
    () =>
      verifyTestPayment({
        orderId: String(order._id),
        userId: String(fixture.user._id),
        razorpayOrderId: stubbedOrderId,
        razorpayPaymentId: failedPaymentId,
        razorpaySignature: signature,
      }),
    {
      statusCode: 409,
      message: "Gateway payment verification failed",
    },
  );

  const recovery = await recoverTestPayment({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(recovery.status, "pending");
  assert.equal(recovery.requiresReview, false);
  assert.equal(recovery.canResume, true);
  assert.equal(recovery.payment.razorpayOrderId, stubbedOrderId);

  const savedOrder = await Order.findById(order._id).lean();
  assert.equal(savedOrder.orderStatus, ORDER_STATUS.PENDING);
  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.PENDING);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.RESERVED);
});

test("3. Pending payment preserves reservation and blocks premature cancellation when gateway outcome is pending/authorized", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 5, quantity: 1 });
  const stubbedOrderId = "order_TestPending001";
  const authorizedPaymentId = "pay_TestAuth001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchOrderPayments: async () => ({
      count: 1,
      items: [
        {
          id: authorizedPaymentId,
          order_id: stubbedOrderId,
          status: "authorized",
          captured: false,
          amount: fixture.checkout.pricing.totalAmount,
          currency: "INR",
        },
      ],
    }),
  });

  const { order } = await createOnlineOrder(fixture.request);

  const statusResult = await getOnlinePaymentStatus({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(statusResult.order.paymentStatus, PAYMENT_STATUS.PENDING);
  assert.equal(statusResult.payment.status, PAYMENT_STATUS.PENDING);
  assert.equal(statusResult.payment.razorpayOrderId, stubbedOrderId);

  const recovery = await recoverTestPayment({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(recovery.status, "pending");
  assert.equal(recovery.canResume, false);
  assert.equal(recovery.requiresReview, false);

  const cancelAttempt = await cancelPendingTestReservation({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(cancelAttempt.action, "hold");
  assert.equal(cancelAttempt.reason, "Payment outcome is uncertain");

  const savedOrder = await Order.findById(order._id).lean();
  assert.equal(savedOrder.orderStatus, ORDER_STATUS.PENDING);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.RESERVED);
});

test("4. Payment recovery recovers missing gateway order and reconciles captured payment", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 8, quantity: 2 });
  const stubbedOrderId = "order_TestRecover001";
  const capturedPaymentId = "pay_TestRecover001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
  });

  const { order, payment } = await createOnlineOrder(fixture.request);

  // Simulate an uncertain CREATING state prior to storing razorpayOrderId locally
  await Payment.updateOne(
    { _id: payment._id },
    {
      $set: { gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATING },
      $unset: { razorpayOrderId: 1 },
    },
  );

  createStubGateway({
    fetchOrders: async ({ receipt }) => {
      assert.equal(receipt, order.orderId);
      return {
        items: [
          {
            id: stubbedOrderId,
            amount: fixture.checkout.pricing.totalAmount,
            currency: "INR",
            receipt: order.orderId,
          },
        ],
      };
    },
    fetchOrderPayments: async (gatewayOrderId) => {
      assert.equal(gatewayOrderId, stubbedOrderId);
      return {
        count: 1,
        items: [
          {
            id: capturedPaymentId,
            order_id: stubbedOrderId,
            status: "captured",
            captured: true,
            amount: fixture.checkout.pricing.totalAmount,
            currency: "INR",
          },
        ],
      };
    },
    fetchPayment: async (paymentId) => {
      assert.equal(paymentId, capturedPaymentId);
      return {
        id: capturedPaymentId,
        order_id: stubbedOrderId,
        status: "captured",
        captured: true,
        amount: fixture.checkout.pricing.totalAmount,
        currency: "INR",
      };
    },
  });

  const recovery = await recoverTestPayment({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(recovery.status, "confirmed");
  assert.equal(recovery.requiresReview, false);
  assert.equal(recovery.canResume, false);

  const [savedOrder, savedPayment] = await Promise.all([
    Order.findById(order._id).lean(),
    Payment.findById(payment._id).lean(),
  ]);

  assert.equal(savedOrder.orderStatus, ORDER_STATUS.CONFIRMED);
  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.PAID);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.DEDUCTED);
  assert.equal(savedPayment.gatewayOrderStatus, GATEWAY_ORDER_STATUS.CREATED);
  assert.equal(savedPayment.razorpayOrderId, stubbedOrderId);
  assert.equal(savedPayment.razorpayPaymentId, capturedPaymentId);
});

test("5. Reservation cancellation releases stock and rejects release if payment was captured", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 10, quantity: 3 });
  const stubbedOrderId = "order_TestCancel001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchOrderPayments: async () => ({ count: 0, items: [] }),
  });

  const { order, payment } = await createOnlineOrder(fixture.request);

  const productWhileReserved = await Product.findById(fixture.product._id).lean();
  assert.equal(productWhileReserved.variants[0].stock, 7);

  // Guard check: cancellation must block if gateway reports a captured payment
  createStubGateway({
    createOrder: async () => {
      throw new Error("Unused");
    },
    fetchPayment: async () => {
      throw new Error("Unused");
    },
    fetchOrders: async () => ({ items: [] }),
    fetchOrderPayments: async () => ({
      count: 1,
      items: [
        {
          id: "pay_CapturedDuringCancel001",
          order_id: stubbedOrderId,
          status: "captured",
          captured: true,
          amount: fixture.checkout.pricing.totalAmount,
          currency: "INR",
        },
      ],
    }),
  });

  const blocked = await cancelPendingTestReservation({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(blocked.action, "reconcile_captured");

  // Clean no-payment case: cancellation releases reservation and restores stock
  createStubGateway({
    fetchOrderPayments: async () => ({ count: 0, items: [] }),
  });

  const cancelled = await cancelPendingTestReservation({
    userId: String(fixture.user._id),
    orderId: String(order._id),
  });

  assert.equal(cancelled.action, "released");
  assert.equal(cancelled.orderId, String(order._id));

  const [savedOrder, savedPayment, restoredProduct] = await Promise.all([
    Order.findById(order._id).lean(),
    Payment.findById(payment._id).lean(),
    Product.findById(fixture.product._id).lean(),
  ]);

  assert.equal(savedOrder.orderStatus, ORDER_STATUS.CANCELLED);
  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.CANCELLED);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.RELEASED);
  assert.equal(savedOrder.reservationExpiresAt, null);
  assert.equal(savedPayment.status, PAYMENT_STATUS.CANCELLED);
  assert.equal(restoredProduct.variants[0].stock, 10);
});

test("6. Invalid payment signature is rejected without calling gateway or confirming order", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 10, quantity: 1 });
  const stubbedOrderId = "order_TestBadSig001";
  const stubbedPaymentId = "pay_TestBadSig001";
  let fetchPaymentCalls = 0;

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchPayment: async () => {
      fetchPaymentCalls += 1;
      return {};
    },
  });

  const { order } = await createOnlineOrder(fixture.request);

  await assert.rejects(
    () =>
      verifyTestPayment({
        orderId: String(order._id),
        userId: String(fixture.user._id),
        razorpayOrderId: stubbedOrderId,
        razorpayPaymentId: stubbedPaymentId,
        razorpaySignature: "f".repeat(64),
      }),
    {
      statusCode: 400,
      message: "Invalid payment signature",
    },
  );

  assert.equal(fetchPaymentCalls, 0);

  const savedOrder = await Order.findById(order._id).lean();
  assert.equal(savedOrder.orderStatus, ORDER_STATUS.PENDING);
  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.PENDING);
  assert.equal(savedOrder.inventoryStatus, INVENTORY_STATUS.RESERVED);
});

test("7. Duplicate payment prevention enforces idempotency and rejects conflicting payment IDs", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 10, quantity: 2 });
  const stubbedOrderId = "order_TestDup001";
  const firstPaymentId = "pay_TestDup001";
  const secondPaymentId = "pay_TestDup002";
  let createOrderCalls = 0;

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => {
      createOrderCalls += 1;
      return {
        id: stubbedOrderId,
        amount,
        currency,
        receipt,
      };
    },
    fetchPayment: async (paymentId) => ({
      id: paymentId,
      order_id: stubbedOrderId,
      status: "captured",
      captured: true,
      amount: fixture.checkout.pricing.totalAmount,
      currency: "INR",
    }),
  });

  const firstCreate = await createOnlineOrder(fixture.request);
  const duplicateCreate = await createOnlineOrder(fixture.request);

  assert.equal(firstCreate.isExistingOrder, false);
  assert.equal(duplicateCreate.isExistingOrder, true);
  assert.equal(String(duplicateCreate.order._id), String(firstCreate.order._id));
  assert.equal(createOrderCalls, 1);

  const firstSignature = signTestPayment({
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: firstPaymentId,
  });

  const firstVerify = await verifyTestPayment({
    orderId: String(firstCreate.order._id),
    userId: String(fixture.user._id),
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: firstPaymentId,
    razorpaySignature: firstSignature,
  });

  assert.equal(firstVerify.success, true);
  assert.equal(firstVerify.alreadyVerified, false);

  // Replaying same payment succeeds idempotently
  const replayVerify = await verifyTestPayment({
    orderId: String(firstCreate.order._id),
    userId: String(fixture.user._id),
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: firstPaymentId,
    razorpaySignature: firstSignature,
  });

  assert.equal(replayVerify.success, true);
  assert.equal(replayVerify.alreadyVerified, true);

  // Different payment ID on already-confirmed order is rejected
  const conflictingSignature = signTestPayment({
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: secondPaymentId,
  });

  await assert.rejects(
    () =>
      verifyTestPayment({
        orderId: String(firstCreate.order._id),
        userId: String(fixture.user._id),
        razorpayOrderId: stubbedOrderId,
        razorpayPaymentId: secondPaymentId,
        razorpaySignature: conflictingSignature,
      }),
    {
      statusCode: 409,
      message: "Gateway payment verification failed",
    },
  );

  const savedPayment = await Payment.findById(firstCreate.payment._id).lean();
  const savedProduct = await Product.findById(fixture.product._id).lean();

  assert.equal(savedPayment.razorpayPaymentId, firstPaymentId);
  assert.equal(savedProduct.variants[0].stock, 8);
});

test("8. Simulated refund processes once for cancelled paid order and blocks duplicate refunds", async (t) => {
  t.after(() => installUnstubbedGatewayGuard());

  const fixture = await createFixture({ stock: 10, quantity: 2 });
  const stubbedOrderId = "order_TestRefund001";
  const stubbedPaymentId = "pay_TestRefund001";

  createStubGateway({
    createOrder: async ({ amount, currency, receipt }) => ({
      id: stubbedOrderId,
      amount,
      currency,
      receipt,
    }),
    fetchPayment: async () => ({
      id: stubbedPaymentId,
      order_id: stubbedOrderId,
      status: "captured",
      captured: true,
      amount: fixture.checkout.pricing.totalAmount,
      currency: "INR",
    }),
  });

  const { order, payment } = await createOnlineOrder(fixture.request);

  const signature = signTestPayment({
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: stubbedPaymentId,
  });

  await verifyTestPayment({
    orderId: String(order._id),
    userId: String(fixture.user._id),
    razorpayOrderId: stubbedOrderId,
    razorpayPaymentId: stubbedPaymentId,
    razorpaySignature: signature,
  });

  const cancellation = await cancelCustomerOrder({
    userId: String(fixture.user._id),
    orderId: String(order._id),
    reason: "Ordered wrong jersey size",
    refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
  });

  assert.equal(cancellation.orderStatus, ORDER_STATUS.CANCELLED);
  assert.equal(cancellation.paymentStatus, PAYMENT_STATUS.REFUND_PENDING);
  assert.equal(cancellation.inventoryStatus, INVENTORY_STATUS.RESTORED);

  const refundResult = await processOrderRefund({
    orderId: String(order._id),
    adminId: String(fixture.admin._id),
    refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
    note: "Automated simulated refund test",
  });

  assert.equal(refundResult.isSimulatedRefund, true);
  assert.equal(refundResult.isMockRefund, false);
  assert.equal(refundResult.refundStatus, REFUND_STATUS.PROCESSED);
  assert.equal(refundResult.paymentStatus, PAYMENT_STATUS.REFUNDED);
  assert.equal(refundResult.refundAmount, fixture.checkout.pricing.totalAmount);

  const [savedOrder, savedPayment, restoredProduct] = await Promise.all([
    Order.findById(order._id).lean(),
    Payment.findById(payment._id).lean(),
    Product.findById(fixture.product._id).lean(),
  ]);

  assert.equal(savedOrder.paymentStatus, PAYMENT_STATUS.REFUNDED);
  assert.equal(savedPayment.status, PAYMENT_STATUS.REFUNDED);
  assert.equal(savedPayment.refund.status, REFUND_STATUS.PROCESSED);
  assert.equal(savedPayment.refund.requestState, REFUND_REQUEST_STATE.COMPLETED);
  assert.equal(restoredProduct.variants[0].stock, 10);

  await assert.rejects(
    () =>
      processOrderRefund({
        orderId: String(order._id),
        adminId: String(fixture.admin._id),
        refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
        note: "Duplicate refund attempt",
      }),
    {
      statusCode: 409,
      message: "Order is already refunded",
    },
  );
});
