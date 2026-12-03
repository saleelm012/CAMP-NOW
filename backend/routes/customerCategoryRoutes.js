import express from "express";

import protect from "../middlewares/authMiddleware.js";

import { listCustomerCategories } from "../controllers/customerCategoryController.js";

const router = express.Router();

router.get("/", protect, listCustomerCategories);

export default router;
