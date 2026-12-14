import { randomBytes } from "node:crypto";

const generateOrderId = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  const randomPart = randomBytes(4).toString("hex").toUpperCase();

  return `CN-${date}-${randomPart}`;
};

export default generateOrderId;
