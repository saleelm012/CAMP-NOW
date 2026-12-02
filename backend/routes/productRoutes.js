import express from "express";

import protectAdmin from "../middlewares/adminMiddleware.js";

import productUpload from "../middlewares/productUploadMiddleware.js";

import {
    addProduct,
    listProducts,
    getProduct,
    editProduct,
    deleteProduct,
    restoreDeletedProduct
} from "../controllers/productController.js";

const router = express.Router();


// Protect all product management routes

router.use(protectAdmin);


// Create product

router.post("/", productUpload, addProduct);


// Get all products

router.get("/", listProducts);


// Get single product

router.get("/:id", getProduct);


// Edit product

router.patch("/:id", productUpload, editProduct);


// Restore deleted product

router.patch("/:id/restore", restoreDeletedProduct);


// Soft delete product

router.delete("/:id", deleteProduct);


export default router;