import { test } from "node:test";
import assert from "node:assert/strict";

import {
  validateDemoConfig,
  protectDemoAccess,
} from "../middlewares/demoAccessMiddleware.js";

const TOKEN = "dummy-test-token-for-demo-security-testing";

const setup = (t) => {
  const previousEnv = { ...process.env };

  process.env.DEMO_MODE = "true";
  process.env.NODE_ENV = "production";
  process.env.DEMO_ACCESS_TOKEN = TOKEN;
  process.env.MONGO_URI =
    "mongodb://localhost:27017/football_ecommerce_demo";

  t.after(() => {
    for (const key of Object.keys(process.env)) {
      if (!(key in previousEnv)) {
        delete process.env[key];
      }
    }

    Object.assign(process.env, previousEnv);
  });
};

const runMiddleware = (token) => {
  const result = {
    allowed: false,
    status: null,
    body: null,
  };

  const req = {
    get: () => token,
  };

  const res = {
    status(code) {
      result.status = code;
      return this;
    },

    json(body) {
      result.body = body;
      return this;
    },
  };

  protectDemoAccess(req, res, () => {
    result.allowed = true;
  });

  return result;
};

// Configuration Tests

test("Should accept valid demo configuration", (t) => {
  setup(t);

  assert.doesNotThrow(() => validateDemoConfig());
});

test("Should reject missing demo access token", (t) => {
  setup(t);

  delete process.env.DEMO_ACCESS_TOKEN;

  assert.throws(() => validateDemoConfig());
});

test("Should reject a short demo access token", (t) => {
  setup(t);

  process.env.DEMO_ACCESS_TOKEN = "short";

  assert.throws(() => validateDemoConfig());
});

test("Should reject production database in demo mode", (t) => {
  setup(t);

  process.env.MONGO_URI =
    "mongodb://localhost:27017/football_ecommerce";

  assert.throws(() => validateDemoConfig());
});

test("Should require production security settings", (t) => {
  setup(t);

  process.env.NODE_ENV = "development";

  assert.throws(() => validateDemoConfig());
});

// Middleware Access Tests

test("Should allow valid demo access token", (t) => {
  setup(t);

  const result = runMiddleware(TOKEN);

  assert.equal(result.allowed, true);
});

test("Should reject missing demo access token", (t) => {
  setup(t);

  const result = runMiddleware(undefined);

  assert.equal(result.allowed, false);
  assert.equal(result.status, 403);
});

test("Should reject invalid demo access token", (t) => {
  setup(t);

  const result = runMiddleware("invalid-token");

  assert.equal(result.allowed, false);
  assert.equal(result.status, 403);
});

test("Should reject incorrect token of equal length", (t) => {
  setup(t);

  const result = runMiddleware("x".repeat(TOKEN.length));

  assert.equal(result.allowed, false);
  assert.equal(result.status, 403);
});

test("Should preserve normal access when demo mode is disabled", (t) => {
  setup(t);

  process.env.DEMO_MODE = "false";

  const result = runMiddleware(undefined);

  assert.equal(result.allowed, true);
});