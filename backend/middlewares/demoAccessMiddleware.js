import { timingSafeEqual } from "node:crypto";

export const validateDemoConfig = () => {
  if (process.env.DEMO_MODE !== "true") return;

  const token = process.env.DEMO_ACCESS_TOKEN;

  if (!token || token.length < 32) {
    throw new Error("Invalid demo access configuration");
  }

  if (process.env.NODE_ENV !== "production") {
    throw new Error("Demo requires production security settings");
  }

  const databaseName = new URL(process.env.MONGO_URI).pathname.slice(1);

  if (databaseName !== "football_ecommerce_demo") {
    throw new Error("Demo requires an isolated database");
  }
};

export const protectDemoAccess = (req, res, next) => {
  if (process.env.DEMO_MODE !== "true") {
    return next();
  }

  const expectedToken = process.env.DEMO_ACCESS_TOKEN;
  const suppliedToken = req.get("x-demo-access-token");

  if (!expectedToken || !suppliedToken) {
    return res.status(403).json({
      message: "Demo access denied",
    });
  }

  const expected = Buffer.from(expectedToken);
  const supplied = Buffer.from(suppliedToken);

  const isValid =
    expected.length === supplied.length && timingSafeEqual(expected, supplied);

  if (!isValid) {
    return res.status(403).json({
      message: "Demo access denied",
    });
  }

  return next();
};
