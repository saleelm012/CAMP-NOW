import test, {
  before,
  after,
  beforeEach,
} from "node:test";

import assert from "node:assert/strict";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import { MongoMemoryReplSet } from "mongodb-memory-server";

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
  RETURN_STATUS,
} from "../constants/orderConstants.js";

import {
  PAYMENT_PROVIDER_MODE,
  GATEWAY_ORDER_STATUS,
} from "../constants/paymentGatewayConstants.js";

import {
  REFUND_METHOD,
  REFUND_REQUEST_STATE,
} from "../constants/refundConstants.js";

import {
  WALLET_TRANSACTION_SOURCE,
  WALLET_TRANSACTION_TYPE,
} from "../constants/walletConstants.js";

// Restrict Payment Configuration to Test Mode

process.env.NODE_ENV = "test";
process.env.PAYMENT_MODE = "test";
process.env.WALLET_REFUND_ENABLED = "true";

const { processWalletRefund } = await import(
  "../services/payment/walletRefundProcessingService.js"
);

const { processTestRefund } = await import(
  "../services/payment/testRefundService.js"
);

// Test Database Configuration

let replicaSet;

// Start Isolated Database

before(async () => {
  replicaSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: "wiredTiger",
    },
  });

  await mongoose.connect(replicaSet.getUri(), {
    dbName: "camp_nou_order_refund_test",
  });

  await Promise.all([
    Order.init(),
    Payment.init(),
    Wallet.init(),
    WalletTransaction.init(),
  ]);
});

// Clear Temporary Test Data

beforeEach(async () => {
  assert.equal(
    mongoose.connection.name,
    "camp_nou_order_refund_test",
  );

  await WalletTransaction.deleteMany({});
  await Wallet.deleteMany({});
  await Payment.deleteMany({});
  await Order.deleteMany({});
});

// Stop Test Database

after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    if (replicaSet) {
      await replicaSet.stop();
    }
  }
});

// Create Valid Refund Test Documents

const createRefundTestData = async ({
  orderStatus = ORDER_STATUS.CANCELLED,
  refundAmount = 10000,
  refundMethod = REFUND_METHOD.WALLET,
  selectedAt = new Date(),
} = {}) => {
  const userId = new mongoose.Types.ObjectId();
  const adminId = new mongoose.Types.ObjectId();
  const productId = new mongoose.Types.ObjectId();
  const variantId = new mongoose.Types.ObjectId();

  const uniqueId = randomUUID();

  const amount = 10000;

  const order = await Order.create({
    orderId: `CN-TEST-${uniqueId}`,

    user: userId,

    customer: {
      name: "Test Customer",
      email: "customer@example.com",
      phone: "0000000000",
    },

    items: [
      {
        product: productId,
        variantId,
        name: "Test Football Product",
        color: "Black",
        size: "8",
        quantity: 1,
        originalPrice: amount,
        discount: 0,
        finalPrice: amount,
        itemTotal: amount,
      },
    ],

    deliveryAddress: {
      fullName: "Test Customer",
      phone: "0000000000",
      addressLine1: "Test Address",
      city: "Test City",
      state: "Kerala",
      pincode: "000000",
      country: "India",
      addressType: "Home",
    },

    pricing: {
      subtotal: amount,
      discount: 0,
      shippingCharge: 0,
      tax: 0,
      totalAmount: amount,
      currency: "INR",
    },

    paymentMethod: PAYMENT_METHOD.RAZORPAY,

    paymentStatus: PAYMENT_STATUS.REFUND_PENDING,

    refundPreference: {
      method: refundMethod,
      selectedAt: refundMethod === null
        ? null
        : selectedAt,
    },

    orderStatus,

    inventoryStatus: INVENTORY_STATUS.RESTORED,

    returnRequest: {
      status:
        orderStatus === ORDER_STATUS.RETURNED
          ? RETURN_STATUS.COMPLETED
          : RETURN_STATUS.NONE,
    },

    idempotencyKey: uniqueId,

    requestHash: "a".repeat(64),
  });

  const payment = await Payment.create({
    order: order._id,

    user: userId,

    method: PAYMENT_METHOD.RAZORPAY,

    providerMode: PAYMENT_PROVIDER_MODE.TEST,

    gatewayOrderStatus: GATEWAY_ORDER_STATUS.CREATED,

    amount,

    currency: "INR",

    attemptNumber: 1,

    status: PAYMENT_STATUS.REFUND_PENDING,

    razorpayOrderId: `order_${uniqueId.replaceAll("-", "")}`,

    razorpayPaymentId: `pay_${uniqueId.replaceAll("-", "")}`,

    verifiedAt: new Date(),

    paidAt: new Date(),

    refund: {
      amount: refundAmount,

      status: REFUND_STATUS.PENDING,

      requestState: REFUND_REQUEST_STATE.NOT_STARTED,

      requestedAt: new Date(),
    },
  });

  return {
    order,
    payment,
    userId,
    adminId,
    amount,
  };
};

// Process Simulated Wallet Refund

const executeWalletRefund = (data, options = {}) => {
  return processWalletRefund({
    orderId: data.order._id,

    adminId: data.adminId,

    note: "Integration test wallet refund",
    ...options,
  });
};

// Process Simulated Original Payment Refund

const executeOriginalRefund = (data) => {
  return processTestRefund({
    orderId: data.order._id,

    adminId: data.adminId,

    note: "Integration test original payment refund",
  });
};

// Verify Refund State Remains Unchanged

const assertRefundUnchanged = async (data) => {
  const order = await Order.findById(
    data.order._id,
  ).lean();

  const payment = await Payment.findById(
    data.payment._id,
  ).lean();

  assert.ok(order);

  assert.ok(payment);

  assert.equal(
    order.paymentStatus,
    PAYMENT_STATUS.REFUND_PENDING,
  );

  assert.equal(
    order.orderStatus,
    data.order.orderStatus,
  );

  assert.equal(
    order.inventoryStatus,
    data.order.inventoryStatus,
  );

  assert.equal(
    order.refundPreference?.method ?? null,
    data.order.refundPreference?.method ?? null,
  );

  assert.deepEqual(
    order.refundPreference?.selectedAt ?? null,
    data.order.refundPreference?.selectedAt ?? null,
  );

  assert.equal(
    payment.status,
    PAYMENT_STATUS.REFUND_PENDING,
  );

  assert.equal(
    payment.refund.status,
    REFUND_STATUS.PENDING,
  );

  assert.equal(
    payment.refund.requestState,
    REFUND_REQUEST_STATE.NOT_STARTED,
  );

  assert.equal(payment.refund.requestId, null);

  assert.equal(payment.refund.method, null);

  assert.equal(payment.refund.processedAt, null);

  assert.equal(
    await Wallet.countDocuments({
      user: data.userId,
    }),
    0,
  );

  assert.equal(
    await WalletTransaction.countDocuments({
      order: data.order._id,
    }),
    0,
  );
};

// Verify Successful Original Payment Refund

const assertOriginalRefundCompleted = async (data) => {
  const order = await Order.findById(
    data.order._id,
  ).lean();

  const payment = await Payment.findById(
    data.payment._id,
  ).lean();

  assert.ok(order);

  assert.ok(payment);

  assert.equal(
    order.paymentStatus,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(
    payment.status,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(
    payment.refund.status,
    REFUND_STATUS.PROCESSED,
  );

  assert.equal(
    payment.refund.method,
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );

  assert.equal(
    payment.refund.requestState,
    REFUND_REQUEST_STATE.COMPLETED,
  );

  assert.equal(
    payment.refund.amount,
    data.amount,
  );

  assert.ok(payment.refund.requestId);

  assert.ok(payment.refund.processedAt);

  assert.equal(
    await Wallet.countDocuments({
      user: data.userId,
    }),
    0,
  );

  assert.equal(
    await WalletTransaction.countDocuments({
      order: data.order._id,
    }),
    0,
  );
};

// Test 1: Successful Cancelled Order Wallet Refund

test("Should refund a cancelled order to the customer wallet", async () => {
  const data = await createRefundTestData();

  const result = await executeWalletRefund(data);

  assert.equal(
    result.refundMethod,
    REFUND_METHOD.WALLET,
  );

  assert.equal(
    result.paymentStatus,
    PAYMENT_STATUS.REFUNDED,
  );

  const wallet = await Wallet.findOne({
    user: data.userId,
  }).lean();

  assert.ok(wallet);

  assert.equal(wallet.balance, data.amount);

  const transaction = await WalletTransaction.findOne({
    referenceId: `refund:${data.order._id}`,
  }).lean();

  assert.ok(transaction);

  assert.equal(transaction.amount, data.amount);

  assert.equal(
    transaction.source,
    WALLET_TRANSACTION_SOURCE.REFUND,
  );

  assert.equal(
    transaction.type,
    WALLET_TRANSACTION_TYPE.CREDIT,
  );

  assert.equal(transaction.balanceBefore, 0);

  assert.equal(
    transaction.balanceAfter,
    data.amount,
  );
});

// Test 2: Order and Payment Synchronization

test("Should synchronize order and payment refund statuses", async () => {
  const data = await createRefundTestData();

  await executeWalletRefund(data);

  const order = await Order.findById(
    data.order._id,
  ).lean();

  const payment = await Payment.findById(
    data.payment._id,
  ).lean();

  assert.equal(
    order.paymentStatus,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(
    payment.status,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(
    payment.refund.status,
    REFUND_STATUS.PROCESSED,
  );

  assert.equal(
    payment.refund.method,
    REFUND_METHOD.WALLET,
  );

  assert.equal(
    payment.refund.requestState,
    REFUND_REQUEST_STATE.COMPLETED,
  );

  assert.ok(payment.refund.requestId);

  assert.ok(payment.refund.processedAt);

  assert.equal(
    String(payment.refund.initiatedBy),
    String(data.adminId),
  );

  assert.equal(
    order.orderStatus,
    ORDER_STATUS.CANCELLED,
  );

  assert.equal(
    order.inventoryStatus,
    INVENTORY_STATUS.RESTORED,
  );

  assert.equal(
    order.refundPreference.method,
    REFUND_METHOD.WALLET,
  );
});

// Test 3: Returned Order Refund

test("Should refund a completed returned order to the wallet", async () => {
  const data = await createRefundTestData({
    orderStatus: ORDER_STATUS.RETURNED,
  });

  await executeWalletRefund(data);

  const order = await Order.findById(
    data.order._id,
  ).lean();

  const wallet = await Wallet.findOne({
    user: data.userId,
  }).lean();

  assert.equal(
    order.orderStatus,
    ORDER_STATUS.RETURNED,
  );

  assert.equal(
    order.returnRequest.status,
    RETURN_STATUS.COMPLETED,
  );

  assert.equal(
    order.paymentStatus,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(wallet.balance, data.amount);
});

// Test 4: Duplicate Refund Prevention

test("Should prevent duplicate order wallet refunds", async () => {
  const data = await createRefundTestData();

  await executeWalletRefund(data);

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,
      message: "Order is already refunded",
    },
  );

  const wallet = await Wallet.findOne({
    user: data.userId,
  }).lean();

  assert.equal(wallet.balance, data.amount);

  assert.equal(
    await WalletTransaction.countDocuments({
      order: data.order._id,
    }),
    1,
  );
});

// Test 5: Concurrent Duplicate Refund Prevention

test("Should prevent concurrent duplicate order wallet refunds", async () => {
  const data = await createRefundTestData();

  const results = await Promise.allSettled([
    executeWalletRefund(data),

    executeWalletRefund(data),
  ]);

  const successfulRequests = results.filter(
    (result) => result.status === "fulfilled",
  );

  const rejectedRequests = results.filter(
    (result) => result.status === "rejected",
  );

  assert.equal(successfulRequests.length, 1);

  assert.equal(rejectedRequests.length, 1);

  assert.equal(
    rejectedRequests[0].reason.statusCode,
    409,
  );

  const wallet = await Wallet.findOne({
    user: data.userId,
  }).lean();

  assert.equal(wallet.balance, data.amount);

  assert.equal(
    await WalletTransaction.countDocuments({
      order: data.order._id,
    }),
    1,
  );
});

// Test 6: Refund Amount Mismatch

test("Should reject refund amount mismatches without crediting the wallet", async () => {
  const data = await createRefundTestData({
    refundAmount: 5000,
  });

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,
    },
  );

  await assertRefundUnchanged(data);
});

// Test 7: Concurrent Refund Methods Must Not Double Refund

test("Should complete exactly one refund during competing method requests", async () => {
  const data = await createRefundTestData({ refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT });
  const results = await Promise.allSettled([
    executeWalletRefund(data, { customerConsentConfirmed: true }),
    executeOriginalRefund(data),
  ]);
  const successes = results.filter(result => result.status === "fulfilled");
  const failures = results.filter(result => result.status === "rejected");
  assert.equal(successes.length, 1);
  assert.equal(failures.length, 1);
  assert.equal(failures[0].reason.statusCode, 409);
  const method = successes[0].value.refundMethod;
  assert.ok([REFUND_METHOD.WALLET, REFUND_METHOD.ORIGINAL_PAYMENT].includes(method));
  if (method === REFUND_METHOD.ORIGINAL_PAYMENT) {
    await assertOriginalRefundCompleted(data);
  } else {
    const order = await Order.findById(data.order._id).lean();
    const payment = await Payment.findById(data.payment._id).lean();
    assert.equal(order.paymentStatus, PAYMENT_STATUS.REFUNDED);
    assert.equal(payment.status, PAYMENT_STATUS.REFUNDED);
    assert.equal(payment.refund.status, REFUND_STATUS.PROCESSED);
    assert.equal(payment.refund.method, REFUND_METHOD.WALLET);
    assert.equal(payment.refund.requestState, REFUND_REQUEST_STATE.COMPLETED);
    const wallet = await Wallet.findOne({ user: data.userId }).lean();
    assert.equal(wallet.balance, data.amount);
    assert.equal(await WalletTransaction.countDocuments({ order: data.order._id }), 1);
  }
});

// Test 8: Complete Refund Transaction Rollback

test("Should roll back the entire wallet refund when payment saving fails", async (t) => {
  const data = await createRefundTestData();

  // Create Existing Wallet Balance

  await Wallet.create({
    user: data.userId,
    balance: 5000,
    currency: "INR",
  });

  let saveAttempted = false;

  // Simulate Payment Save Failure

  const saveMock = t.mock.method(
    Payment.prototype,
    "save",
    async function () {
      saveAttempted = true;

      throw new Error(
        "Simulated payment save failure",
      );
    },
  );

  try {
    await assert.rejects(
      () => executeWalletRefund(data),
      {
        message: "Simulated payment save failure",
      },
    );
  } finally {
    saveMock.mock.restore();
  }

  assert.equal(saveAttempted, true);

  // Verify Wallet Balance Rollback

  const wallet = await Wallet.findOne({
    user: data.userId,
  }).lean();

  assert.ok(wallet);

  assert.equal(wallet.balance, 5000);

  // Verify Wallet Transaction Rollback

  const transactionCount =
    await WalletTransaction.countDocuments({
      order: data.order._id,
    });

  assert.equal(transactionCount, 0);

  // Verify Order Status Rollback

  const order = await Order.findById(
    data.order._id,
  ).lean();

  assert.equal(
    order.paymentStatus,
    PAYMENT_STATUS.REFUND_PENDING,
  );

  // Verify Payment Status Rollback

  const payment = await Payment.findById(
    data.payment._id,
  ).lean();

  assert.equal(
    payment.status,
    PAYMENT_STATUS.REFUND_PENDING,
  );

  assert.equal(
    payment.refund.status,
    REFUND_STATUS.PENDING,
  );

  assert.equal(
    payment.refund.requestState,
    REFUND_REQUEST_STATE.NOT_STARTED,
  );

  assert.equal(payment.refund.requestId, null);

  assert.equal(payment.refund.method, null);

  assert.equal(payment.refund.processedAt, null);
});

// Test 9: Wallet Refund Without Customer Consent

test("Should reject wallet refund without customer consent", async () => {
  const data = await createRefundTestData({
    refundMethod: null,
  });

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,

      message:
        "Customer consent and reference are required",
    },
  );

  await assertRefundUnchanged(data);
});

// Test 10: Wallet Refund Against Original Payment Preference

test("Should reject wallet refund with original preference and no new consent", async () => {
  const data = await createRefundTestData({
    refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
  });

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,

      message:
        "Customer consent and reference are required",
    },
  );

  await assertRefundUnchanged(data);
});

// Test 11: Admin Original Refund Selection in Simulated Environment

test("Should allow simulated original refund with a stored wallet preference", async () => {
  const data = await createRefundTestData({ refundMethod: REFUND_METHOD.WALLET });
  await executeOriginalRefund(data);
  await assertOriginalRefundCompleted(data);
});

// Test 12: Successful Original Payment Refund

test("Should process original payment refund when customer selected original payment", async () => {
  const data = await createRefundTestData({
    refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT,
  });

  const result = await executeOriginalRefund(data);

  assert.equal(
    result.refundMethod,
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );

  assert.equal(
    result.paymentStatus,
    PAYMENT_STATUS.REFUNDED,
  );

  assert.equal(
    result.isSimulatedRefund,
    true,
  );

  await assertOriginalRefundCompleted(data);
});

// Test 13: Legacy Order Original Payment Refund

test("Should support original payment refund for legacy orders without refund preference", async () => {
  const data = await createRefundTestData({
    refundMethod: null,
  });

  // Remove Preference Field To Simulate Legacy Order

  await Order.collection.updateOne(
    {
      _id: data.order._id,
    },
    {
      $unset: {
        refundPreference: "",
      },
    },
  );

  const result = await executeOriginalRefund(data);

  assert.equal(
    result.refundMethod,
    REFUND_METHOD.ORIGINAL_PAYMENT,
  );

  assert.equal(
    result.isSimulatedRefund,
    true,
  );

  await assertOriginalRefundCompleted(data);
});

// Test 14: Wallet Consent Without Selection Date

test("Should reject wallet refund without consent selection date", async () => {
  const data = await createRefundTestData({
    refundMethod: REFUND_METHOD.WALLET,

    selectedAt: null,
  });

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,

      message:
        "Customer consent and reference are required",
    },
  );

  await assertRefundUnchanged(data);
});

// Test 15: Wallet Consent With Future Selection Date

test("Should reject wallet refund with a future consent selection date", async () => {
  const data = await createRefundTestData({
    refundMethod: REFUND_METHOD.WALLET,

    selectedAt: new Date(
      Date.now() + 24 * 60 * 60 * 1000,
    ),
  });

  await assert.rejects(
    () => executeWalletRefund(data),
    {
      statusCode: 409,

      message:
        "Customer consent and reference are required",
    },
  );

  await assertRefundUnchanged(data);
});

// Additional Admin Consent Tests

test("Should record admin-confirmed customer consent for simulated wallet refund", async () => {
  const data = await createRefundTestData({ refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT });
  const note = "Test customer consent reference";
  const result = await executeWalletRefund(data, { customerConsentConfirmed: true, note });
  assert.equal(result.refundMethod, REFUND_METHOD.WALLET);
  const payment = await Payment.findById(data.payment._id).lean();
  assert.equal(payment.refund.customerConsent.confirmed, true);
  assert.equal(String(payment.refund.customerConsent.recordedBy), String(data.adminId));
  assert.ok(payment.refund.customerConsent.recordedAt instanceof Date);
  assert.equal(payment.refund.customerConsent.reference, note);
  const wallet = await Wallet.findOne({ user: data.userId }).lean();
  assert.equal(wallet.balance, data.amount);
  assert.equal(await WalletTransaction.countDocuments({ order: data.order._id }), 1);
});

test("Should reject admin consent without a reference", async () => {
  const data = await createRefundTestData({ refundMethod: REFUND_METHOD.ORIGINAL_PAYMENT });
  await assert.rejects(() => executeWalletRefund(data, { customerConsentConfirmed: true, note: "   " }),
    { statusCode: 409, message: "Customer consent and reference are required" });
  await assertRefundUnchanged(data);
});