import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

import Wallet from "../models/Wallet.js";
import WalletTransaction from "../models/WalletTransaction.js";

import { creditWallet } from "../services/wallet/walletCreditService.js";

import {
  WALLET_TRANSACTION_TYPE,
  WALLET_TRANSACTION_SOURCE,
} from "../constants/walletConstants.js";

const TEST_DB_NAME = "camp_nou_wallet_credit_test";

let replicaSet;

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

  await Wallet.init();
  await WalletTransaction.init();
});

// Clear Test Database Before Each Test

beforeEach(async () => {
  assert.equal(mongoose.connection.name, TEST_DB_NAME);

  await WalletTransaction.deleteMany({});
  await Wallet.deleteMany({});
});

// Close Test Database

after(async () => {
  await mongoose.disconnect();

  if (replicaSet) {
    await replicaSet.stop();
  }
});

// Create Test Credit Data

const createCreditData = (overrides = {}) => {
  const orderId = new mongoose.Types.ObjectId();

  return {
    userId: new mongoose.Types.ObjectId(),

    orderId,

    amount: 10000,

    source: WALLET_TRANSACTION_SOURCE.REFUND,

    referenceId: `refund:${orderId}`,

    description: "Simulated order refund",

    ...overrides,
  };
};

// Execute Wallet Credit Inside Transaction

const executeCredit = async (data) => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        return await creditWallet({
          ...data,
          session,
        });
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
  } finally {
    await session.endSession();
  }
};

// Create Existing Wallet

const createExistingWallet = async (userId, balance = 0) => {
  return await Wallet.create({
    user: userId,
    balance,
    currency: "INR",
  });
};

// Get Wallet Balance

const getWalletBalance = async (userId) => {
  const wallet = await Wallet.findOne({
    user: userId,
  }).lean();

  return wallet?.balance ?? 0;
};

// Get Wallet Transaction Count

const getTransactionCount = async (userId) => {
  return await WalletTransaction.countDocuments({
    user: userId,
  });
};

// Test 1: Successful Wallet Credit

test("Should credit the customer wallet successfully", async () => {
  const data = createCreditData();

  const result = await executeCredit(data);

  assert.equal(result.alreadyProcessed, false);

  assert.equal(
    await getWalletBalance(data.userId),
    data.amount,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    1,
  );
});

// Test 2: Wallet Transaction Record

test("Should create a correct wallet transaction record", async () => {
  const data = createCreditData();

  await executeCredit(data);

  const transaction = await WalletTransaction.findOne({
    referenceId: data.referenceId,
  }).lean();

  assert.ok(transaction);

  assert.equal(
    String(transaction.user),
    String(data.userId),
  );

  assert.equal(
    String(transaction.order),
    String(data.orderId),
  );

  assert.equal(
    transaction.type,
    WALLET_TRANSACTION_TYPE.CREDIT,
  );

  assert.equal(
    transaction.source,
    WALLET_TRANSACTION_SOURCE.REFUND,
  );

  assert.equal(transaction.amount, data.amount);

  assert.equal(transaction.balanceBefore, 0);

  assert.equal(transaction.balanceAfter, data.amount);
});

// Test 3: Duplicate Credit Prevention

test("Should prevent duplicate wallet credits", async () => {
  const data = createCreditData();

  const firstResult = await executeCredit(data);

  const secondResult = await executeCredit(data);

  assert.equal(firstResult.alreadyProcessed, false);

  assert.equal(secondResult.alreadyProcessed, true);

  assert.equal(
    await getWalletBalance(data.userId),
    data.amount,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    1,
  );
});

// Test 4: Conflicting Reference Prevention

test("Should reject conflicting wallet credit references", async () => {
  const data = createCreditData();

  await executeCredit(data);

  await assert.rejects(() =>
    executeCredit({
      ...data,
      amount: 20000,
    }),
  );

  assert.equal(
    await getWalletBalance(data.userId),
    data.amount,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    1,
  );
});

// Test 5: Transaction Rollback

test("Should roll back wallet credit when the transaction fails", async () => {
  const data = createCreditData();

  const session = await mongoose.startSession();

  try {
    await assert.rejects(
      () =>
        session.withTransaction(async () => {
          await creditWallet({
            ...data,
            session,
          });

          throw new Error("Simulated transaction failure");
        }),

      {
        message: "Simulated transaction failure",
      },
    );
  } finally {
    await session.endSession();
  }

  assert.equal(
    await getWalletBalance(data.userId),
    0,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    0,
  );

  assert.equal(
    await Wallet.countDocuments({
      user: data.userId,
    }),
    0,
  );
});

// Test 6: Invalid Credit Amount

test("Should reject invalid wallet credit amounts", async () => {
  const invalidAmounts = [
    0,
    -100,
    10.5,
    NaN,
    Infinity,
    "10000",
    Number.MAX_SAFE_INTEGER + 1,
  ];

  for (const amount of invalidAmounts) {
    const data = createCreditData({
      amount,
    });

    await assert.rejects(() => executeCredit(data));

    assert.equal(
      await getWalletBalance(data.userId),
      0,
    );

    assert.equal(
      await getTransactionCount(data.userId),
      0,
    );
  }
});

// Test 7: Active Transaction Requirement

test("Should reject wallet credits without an active transaction", async () => {
  const data = createCreditData();

  await assert.rejects(() => creditWallet(data));

  const session = await mongoose.startSession();

  try {
    await assert.rejects(() =>
      creditWallet({
        ...data,
        session,
      }),
    );
  } finally {
    await session.endSession();
  }

  assert.equal(
    await getWalletBalance(data.userId),
    0,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    0,
  );
});

// Test 8: Multiple Wallet Credits

test("Should correctly accumulate multiple wallet credits", async () => {
  const userId = new mongoose.Types.ObjectId();

  const firstCredit = createCreditData({
    userId,
    amount: 10000,
  });

  const secondCredit = createCreditData({
    userId,
    amount: 25000,
  });

  await executeCredit(firstCredit);

  await executeCredit(secondCredit);

  assert.equal(
    await getWalletBalance(userId),
    35000,
  );

  assert.equal(
    await getTransactionCount(userId),
    2,
  );

  const transaction = await WalletTransaction.findOne({
    referenceId: secondCredit.referenceId,
  }).lean();

  assert.equal(transaction.balanceBefore, 10000);

  assert.equal(transaction.balanceAfter, 35000);
});

// Test 9: Concurrent Duplicate Credits

test("Should prevent concurrent duplicate wallet credits", async () => {
  const data = createCreditData();

  await createExistingWallet(data.userId);

  const results = await Promise.all([
    executeCredit(data),
    executeCredit(data),
  ]);

  const successfulCredits = results.filter(
    (result) => !result.alreadyProcessed,
  );

  const duplicateCredits = results.filter(
    (result) => result.alreadyProcessed,
  );

  assert.equal(successfulCredits.length, 1);

  assert.equal(duplicateCredits.length, 1);

  assert.equal(
    await getWalletBalance(data.userId),
    data.amount,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    1,
  );
});

// Test 10: Concurrent Different Credits

test("Should process concurrent different wallet credits correctly", async () => {
  const userId = new mongoose.Types.ObjectId();

  await createExistingWallet(userId);

  const firstCredit = createCreditData({
    userId,
    amount: 10000,
  });

  const secondCredit = createCreditData({
    userId,
    amount: 20000,
  });

  const results = await Promise.all([
    executeCredit(firstCredit),
    executeCredit(secondCredit),
  ]);

  assert.equal(
    results.every((result) => !result.alreadyProcessed),
    true,
  );

  assert.equal(
    await getWalletBalance(userId),
    30000,
  );

  assert.equal(
    await getTransactionCount(userId),
    2,
  );

  const transactions = await WalletTransaction.find({
    user: userId,
  })
    .sort({
      balanceBefore: 1,
    })
    .lean();

  assert.equal(transactions[0].balanceBefore, 0);

  assert.equal(
    transactions[0].balanceAfter,
    transactions[1].balanceBefore,
  );

  assert.equal(transactions[1].balanceAfter, 30000);
});

// Test 11: Concurrent First-Time Duplicate Credits

test("Should prevent duplicate credits during first-time wallet creation", async () => {
  const data = createCreditData();

  const results = await Promise.allSettled([
    executeCredit(data),
    executeCredit(data),
  ]);

  // Retry a duplicate-key race if concurrent wallet creation
  // caused one transaction to fail.

  for (const result of results) {
    if (result.status === "rejected") {
      assert.equal(result.reason.code, 11000);

      const retryResult = await executeCredit(data);

      assert.equal(retryResult.alreadyProcessed, true);
    }
  }

  assert.equal(
    await Wallet.countDocuments({
      user: data.userId,
    }),
    1,
  );

  assert.equal(
    await getWalletBalance(data.userId),
    data.amount,
  );

  assert.equal(
    await getTransactionCount(data.userId),
    1,
  );
});

// Test 12: Concurrent First-Time Different Credits

test("Should process different credits during first-time wallet creation", async () => {
  const userId = new mongoose.Types.ObjectId();

  const firstCredit = createCreditData({
    userId,
    amount: 10000,
  });

  const secondCredit = createCreditData({
    userId,
    amount: 20000,
  });

  const credits = [
    firstCredit,
    secondCredit,
  ];

  const results = await Promise.allSettled(
    credits.map((credit) => executeCredit(credit)),
  );

  // Retry duplicate-key conflicts from simultaneous
  // first-time wallet creation.

  for (let index = 0; index < results.length; index++) {
    const result = results[index];

    if (result.status === "rejected") {
      assert.equal(result.reason.code, 11000);

      await executeCredit(credits[index]);
    }
  }

  assert.equal(
    await Wallet.countDocuments({
      user: userId,
    }),
    1,
  );

  assert.equal(
    await getWalletBalance(userId),
    30000,
  );

  assert.equal(
    await getTransactionCount(userId),
    2,
  );
});