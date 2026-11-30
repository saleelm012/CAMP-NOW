import express from "express";

import protectAdmin from "../middlewares/adminMiddleware.js";

import uploadProductImages from "../middlewares/productUploadMiddleware.js";

import {
    addProduct,
    listProducts,
    getProduct,
    editProduct,
    deleteProduct
} from "../controllers/productController.js";

const router = express.Router();

// Protect all product management routes
router.use(protectAdmin);

// Product routes
router.post("/", uploadProductImages, addProduct);

router.get("/", listProducts);

router.get("/:id", getProduct);

router.patch("/:id", uploadProductImages, editProduct);

router.delete("/:id", deleteProduct);

export default router;