import express from "express";
import protect from "../middlewares/authMiddleware.js";
import { listCustomerProducts } from "../controllers/customerProductController.js";

const router = express.Router();

router.get("/", protect, listCustomerProducts);

export default router;
