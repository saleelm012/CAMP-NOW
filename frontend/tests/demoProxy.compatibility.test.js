/* global process */
import test from "node:test";
import assert from "node:assert/strict";

import handler from "../api/demo-proxy.js";

const VALID_ORDER_ID = "65f1a2b3c4d5e6f7a8b9c0d1";
const DUMMY_PREVIEW_HOST = "camp-nou-demo-preview.vercel.app";
const DUMMY_PREVIEW_ORIGIN = `https://${DUMMY_PREVIEW_HOST}`;
const DUMMY_BACKEND_URL = "https://stubbed-demo-backend.invalid";
const DUMMY_ACCESS_TOKEN = "dummy-server-side-demo-access-token-32chars";

const PAYMENT_ROUTES = [
  {
    name: "payment-status",
    method: "GET",
    path: `orders/${VALID_ORDER_ID}/payment-status`,
    invalidPath: "orders/not-a-valid-id/payment-status",
  },
  {
    name: "test-verify",
    method: "POST",
    path: `orders/${VALID_ORDER_ID}/test-verify`,
    invalidPath: "orders/invalid_order_id/test-verify",
    body: {
      razorpayOrderId: "order_Stub001",
      razorpayPaymentId: "pay_Stub001",
      razorpaySignature: "a".repeat(64),
    },
  },
  {
    name: "payment/recover",
    method: "POST",
    path: `orders/${VALID_ORDER_ID}/payment/recover`,
    invalidPath: "orders/12345/payment/recover",
  },
  {
    name: "payment/cancel",
    method: "POST",
    path: `orders/${VALID_ORDER_ID}/payment/cancel`,
    invalidPath: `orders/${"Z".repeat(24)}/payment/cancel`,
  },
];

const setupProxyTest = (t, { envOverrides = {}, stubResponse } = {}) => {
  const trackedKeys = [
    "DEMO_BACKEND_URL",
    "DEMO_ACCESS_TOKEN",
    "VERCEL_ENV",
    "VERCEL_URL",
  ];
  const previousEnv = {};

  for (const key of trackedKeys) {
    previousEnv[key] = process.env[key];
  }

  const nextEnv = {
    DEMO_BACKEND_URL: DUMMY_BACKEND_URL,
    DEMO_ACCESS_TOKEN: DUMMY_ACCESS_TOKEN,
    VERCEL_ENV: "preview",
    VERCEL_URL: DUMMY_PREVIEW_HOST,
    ...envOverrides,
  };

  for (const key of trackedKeys) {
    if (nextEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = nextEnv[key];
    }
  }

  const previousFetch = globalThis.fetch;
  const fetchCalls = [];

  globalThis.fetch = async (url, options) => {
    fetchCalls.push({ url: String(url), options });

    if (typeof stubResponse === "function") {
      return stubResponse(url, options);
    }

    return {
      status: 200,
      headers: {
        getSetCookie: () => [],
        get: (header) =>
          header.toLowerCase() === "content-type"
            ? "application/json"
            : null,
      },
      text: async () => JSON.stringify({ ok: true }),
    };
  };

  t.after(() => {
    globalThis.fetch = previousFetch;

    for (const key of trackedKeys) {
      if (previousEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previousEnv[key];
      }
    }
  });

  return fetchCalls;
};

const invokeProxy = async ({
  method = "GET",
  path,
  query = {},
  origin = DUMMY_PREVIEW_ORIGIN,
  cookie,
  body,
} = {}) => {
  const req = {
    method,
    query: {
      ...(path !== undefined ? { path } : {}),
      ...query,
    },
    headers: {
      ...(origin !== null && origin !== undefined ? { origin } : {}),
      ...(cookie !== undefined ? { cookie } : {}),
    },
    ...(body !== undefined ? { body } : {}),
  };

  const responseHeaders = new Map();
  let statusCode = null;
  let payloadText = null;

  const res = {
    setHeader(name, value) {
      responseHeaders.set(String(name).toLowerCase(), value);
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      payloadText = JSON.stringify(data);
      return this;
    },
    send(data) {
      payloadText = typeof data === "string" ? data : JSON.stringify(data);
      return this;
    },
  };

  await handler(req, res);

  let parsedJson;

  try {
    parsedJson = payloadText ? JSON.parse(payloadText) : null;
  } catch {
    parsedJson = null;
  }

  return {
    statusCode,
    headers: responseHeaders,
    body: payloadText,
    json: parsedJson,
  };
};

// 1. Compatibility Gap Check: Hosted Razorpay Payment Routes Stay Disabled

for (const route of PAYMENT_ROUTES) {
  test(`Compatibility gap: ${route.method} ${route.name} currently returns 404 without forwarding to stubbed backend`, async (t) => {
    const fetchCalls = setupProxyTest(t, {
      stubResponse: async () => ({
        status: 200,
        headers: {
          getSetCookie: () => [],
          get: () => "application/json",
        },
        text: async () => JSON.stringify({ stubbed: true }),
      }),
    });

    const response = await invokeProxy({
      method: route.method,
      path: route.path,
      body: route.body,
    });

    assert.equal(response.statusCode, 404);
    assert.deepEqual(response.json, { message: "Route unavailable in demo" });
    assert.equal(fetchCalls.length, 0);
  });
}

// 2. HTTP Method Restrictions

test("Security: enforces allowed HTTP methods on order, wallet, and admin routes", async (t) => {
  const fetchCalls = setupProxyTest(t);

  const disallowedCases = [
    { method: "GET", path: "orders" },
    { method: "DELETE", path: "orders" },
    { method: "POST", path: "orders/my-orders" },
    { method: "POST", path: "orders/active-reservation" },
    {
      method: "POST",
      path: "orders/recovery/123e4567-e89b-42d3-a456-426614174000",
    },
    { method: "POST", path: `orders/${VALID_ORDER_ID}` },
    { method: "GET", path: `orders/${VALID_ORDER_ID}/cancel` },
    { method: "GET", path: `orders/${VALID_ORDER_ID}/return` },
    { method: "POST", path: "wallet" },
    { method: "DELETE", path: "wallet/transactions" },
    { method: "GET", path: "admin/login" },
    { method: "POST", path: "admin/me" },
    { method: "POST", path: "admin/orders" },
    { method: "DELETE", path: `admin/orders/${VALID_ORDER_ID}` },
    { method: "POST", path: `admin/orders/${VALID_ORDER_ID}/status` },
    { method: "GET", path: `admin/orders/${VALID_ORDER_ID}/refund` },
  ];

  for (const testCase of disallowedCases) {
    const response = await invokeProxy(testCase);

    assert.equal(
      response.statusCode,
      405,
      `Expected 405 for ${testCase.method} ${testCase.path}`,
    );
    assert.deepEqual(response.json, { message: "Method not allowed" });
  }

  assert.equal(fetchCalls.length, 0);
});

// 3. Invalid Order ID Rejection

test("Security: rejects invalid order IDs across order, admin, and payment routes", async (t) => {
  const fetchCalls = setupProxyTest(t);

  const invalidOrderPaths = [
    { method: "GET", path: "orders/invalid-id" },
    { method: "POST", path: "orders/123/cancel" },
    { method: "POST", path: `orders/${"A".repeat(24)}/return` },
    { method: "GET", path: "orders/../admin/orders" },
    { method: "GET", path: "admin/orders/not-an-object-id" },
    { method: "PATCH", path: "admin/orders/bad-id/status" },
    ...PAYMENT_ROUTES.map((route) => ({
      method: route.method,
      path: route.invalidPath,
      body: route.body,
    })),
  ];

  for (const testCase of invalidOrderPaths) {
    const response = await invokeProxy(testCase);

    assert.equal(
      response.statusCode,
      404,
      `Expected 404 for ${testCase.method} ${testCase.path}`,
    );
    assert.deepEqual(response.json, { message: "Route unavailable in demo" });
  }

  assert.equal(fetchCalls.length, 0);
});

// 4. Invalid Request Origin Rejection

test("Security: rejects missing or mismatched Origin headers on non-GET requests", async (t) => {
  const fetchCalls = setupProxyTest(t);

  const badOrigins = [
    null,
    "",
    "https://evil.example.com",
    `http://${DUMMY_PREVIEW_HOST}`,
    `${DUMMY_PREVIEW_ORIGIN}:8443`,
  ];

  const writeRequests = [
    { method: "POST", path: "orders", body: { paymentMethod: "COD" } },
    {
      method: "POST",
      path: `orders/${VALID_ORDER_ID}/cancel`,
      body: { reason: "Changed mind" },
    },
    {
      method: "PATCH",
      path: `admin/orders/${VALID_ORDER_ID}/status`,
      body: { status: "confirmed" },
    },
  ];

  for (const origin of badOrigins) {
    for (const reqConfig of writeRequests) {
      const response = await invokeProxy({ ...reqConfig, origin });

      assert.equal(
        response.statusCode,
        403,
        `Expected 403 for origin=${String(origin)} on ${reqConfig.method} ${reqConfig.path}`,
      );
      assert.deepEqual(response.json, { message: "Invalid request origin" });
    }
  }

  assert.equal(fetchCalls.length, 0);
});

// 5. Non-Preview Environment Rejection

test("Security: rejects requests when VERCEL_ENV is not preview", async (t) => {
  for (const envValue of [undefined, "production", "development"]) {
    const fetchCalls = setupProxyTest(t, {
      envOverrides: { VERCEL_ENV: envValue },
    });

    const getRes = await invokeProxy({ method: "GET", path: "wallet" });
    assert.equal(getRes.statusCode, 403);
    assert.deepEqual(getRes.json, { message: "Preview environment required" });

    const postRes = await invokeProxy({
      method: "POST",
      path: "orders",
      body: { paymentMethod: "COD" },
    });
    assert.equal(postRes.statusCode, 403);
    assert.deepEqual(postRes.json, { message: "Preview environment required" });

    assert.equal(fetchCalls.length, 0);
  }
});

// 6. Server-Side Access Token Never Exposed To Browser

test("Security: injects x-demo-access-token server-side and never exposes secrets to browser responses", async (t) => {
  const fetchCalls = setupProxyTest(t, {
    stubResponse: async (_url, options) => {
      assert.equal(
        options.headers["x-demo-access-token"],
        DUMMY_ACCESS_TOKEN,
      );

      return {
        status: 200,
        headers: {
          getSetCookie: () => ["token=session-cookie; HttpOnly; Path=/"],
          get: (name) =>
            name.toLowerCase() === "content-type"
              ? "application/json"
              : name.toLowerCase() === "x-internal-secret"
                ? DUMMY_ACCESS_TOKEN
                : null,
        },
        text: async () =>
          JSON.stringify({
            wallet: { balance: 250000, currency: "INR" },
          }),
      };
    },
  });

  const okResponse = await invokeProxy({
    method: "GET",
    path: "wallet",
    cookie: "token=customer-session",
  });

  assert.equal(okResponse.statusCode, 200);
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].options.headers.cookie, "token=customer-session");
  assert.ok(!okResponse.body.includes(DUMMY_ACCESS_TOKEN));
  assert.ok(!okResponse.body.includes(DUMMY_BACKEND_URL));
  assert.equal(okResponse.headers.get("x-demo-access-token"), undefined);
  assert.equal(okResponse.headers.get("x-internal-secret"), undefined);
  for (const headerValue of okResponse.headers.values()) {
    assert.ok(!String(headerValue).includes(DUMMY_ACCESS_TOKEN));
  }

  // Upstream failure does not leak backend URL or access token either
  const errorCalls = setupProxyTest(t, {
    stubResponse: async () => {
      throw new Error(`connect failed ${DUMMY_BACKEND_URL} ${DUMMY_ACCESS_TOKEN}`);
    },
  });

  const errResponse = await invokeProxy({ method: "GET", path: "wallet" });
  assert.equal(errResponse.statusCode, 502);
  assert.deepEqual(errResponse.json, { message: "Demo backend unavailable" });
  assert.equal(errorCalls.length, 1);
  assert.ok(!errResponse.body.includes(DUMMY_ACCESS_TOKEN));
  assert.ok(!errResponse.body.includes(DUMMY_BACKEND_URL));
});

// 7. Existing COD, Wallet, and Admin Routes Preserved

test("Regression: existing COD order, Wallet, and Admin proxy routes forward cleanly to stubbed backend", async (t) => {
  const fetchCalls = setupProxyTest(t, {
    stubResponse: async (url, options) => {
      const target = new URL(url);

      if (target.pathname === "/api/orders" && options.method === "POST") {
        const parsedBody = JSON.parse(options.body);
        return {
          status: 201,
          headers: {
            getSetCookie: () => [],
            get: (header) =>
              header.toLowerCase() === "content-type"
                ? "application/json"
                : null,
          },
          text: async () =>
            JSON.stringify({
              order: {
                _id: VALID_ORDER_ID,
                paymentMethod: parsedBody.paymentMethod,
              },
            }),
        };
      }

      if (
        target.pathname === "/api/wallet/transactions" &&
        options.method === "GET"
      ) {
        return {
          status: 200,
          headers: {
            getSetCookie: () => [],
            get: (header) =>
              header.toLowerCase() === "content-type"
                ? "application/json"
                : null,
          },
          text: async () =>
            JSON.stringify({
              transactions: [],
              page: Number(target.searchParams.get("page")),
              type: target.searchParams.get("type"),
            }),
        };
      }

      if (target.pathname === "/api/admin/login" && options.method === "POST") {
        return {
          status: 200,
          headers: {
            getSetCookie: () => ["adminToken=stub; HttpOnly; Path=/"],
            get: (header) =>
              header.toLowerCase() === "content-type"
                ? "application/json"
                : null,
          },
          text: async () => JSON.stringify({ success: true }),
        };
      }

      if (
        target.pathname === `/api/admin/orders/${VALID_ORDER_ID}/status` &&
        options.method === "PATCH"
      ) {
        return {
          status: 200,
          headers: {
            getSetCookie: () => [],
            get: (header) =>
              header.toLowerCase() === "content-type"
                ? "application/json"
                : null,
          },
          text: async () => JSON.stringify({ orderStatus: "confirmed" }),
        };
      }

      return {
        status: 500,
        headers: {
          getSetCookie: () => [],
          get: () => "application/json",
        },
        text: async () => JSON.stringify({ message: "Unexpected route" }),
      };
    },
  });

  // COD Order
  const codOrder = await invokeProxy({
    method: "POST",
    path: "orders",
    body: { paymentMethod: "COD" },
  });
  assert.equal(codOrder.statusCode, 201);
  assert.equal(codOrder.json.order.paymentMethod, "COD");

  // Wallet Order
  const walletOrder = await invokeProxy({
    method: "POST",
    path: "orders",
    body: { paymentMethod: "WALLET" },
  });
  assert.equal(walletOrder.statusCode, 201);
  assert.equal(walletOrder.json.order.paymentMethod, "WALLET");

  // Wallet Transactions with query params
  const walletTx = await invokeProxy({
    method: "GET",
    path: "wallet/transactions",
    query: { page: "2", type: "credit" },
  });
  assert.equal(walletTx.statusCode, 200);
  assert.equal(walletTx.json.page, 2);
  assert.equal(walletTx.json.type, "credit");

  // Admin Login
  const adminLogin = await invokeProxy({
    method: "POST",
    path: "admin/login",
    body: { email: "admin@example.com", password: "stub" },
  });
  assert.equal(adminLogin.statusCode, 200);
  assert.deepEqual(adminLogin.headers.get("set-cookie"), [
    "adminToken=stub; HttpOnly; Path=/",
  ]);

  // Admin Order Status Update
  const adminStatus = await invokeProxy({
    method: "PATCH",
    path: `admin/orders/${VALID_ORDER_ID}/status`,
    body: { status: "confirmed" },
  });
  assert.equal(adminStatus.statusCode, 200);
  assert.equal(adminStatus.json.orderStatus, "confirmed");

  assert.equal(fetchCalls.length, 5);
  for (const call of fetchCalls) {
    assert.equal(call.options.headers["x-demo-access-token"], DUMMY_ACCESS_TOKEN);
  }
});
