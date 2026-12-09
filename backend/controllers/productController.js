import mongoose from "mongoose";

import { validateProduct } from "../validators/productValidator.js";
import { parseProductData } from "../utils/parseProductData.js";

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    softDeleteProduct,
    restoreProduct
} from "../services/productService.js";


// Common error handler
const handleError = (res, error) => {

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: "Product validation failed"
        });
    }

    if (error.name === "VersionError") {
        return res.status(409).json({
            message: "Product was modified. Please refresh and try again."
        });
    }

    if ([400, 404, 409, 502].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            message: error.message
        });
    }

    console.error("Product controller error:", error.message);

    return res.status(500).json({
        message: "Internal server error"
    });
};


// Add product
export const addProduct = async (req, res) => {

    try {

        const data = parseProductData(req.body);

        const { isValid, errors } = validateProduct(data);

        if (!isValid) {
            return res.status(400).json({
                message: "Validation failed",
                errors
            });
        }

        const product = await createProduct(data, req.files);

        return res.status(201).json({
            message: "Product created successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// List products
export const listProducts = async (req, res) => {

    try {

        const {
            page = "1",
            limit = "10",
            search = "",
            isDeleted = "false"
        } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !/^\d+$/.test(page) ||
            !/^\d+$/.test(limit) ||
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100 ||
            !Number.isSafeInteger(
                (pageNumber - 1) * limitNumber
            )
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }

        if (
            typeof search !== "string" ||
            search.length > 150
        ) {
            return res.status(400).json({
                message: "Invalid search value"
            });
        }

        // Validate deleted status
        if (!["true", "false"].includes(isDeleted)) {
            return res.status(400).json({
                message: "Invalid deleted status"
            });
        }

        const result = await getProducts({
            page: pageNumber,
            limit: limitNumber,
            search: search.trim(),
            isDeleted: isDeleted === "true"
        });

        return res.status(200).json({
            message: "Products fetched successfully",
            ...result
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// Get single product
export const getProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await getProductById(id);

        return res.status(200).json({
            message: "Product fetched successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// Edit product
export const editProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const data = parseProductData(req.body);

        const { isValid, errors } = validateProduct(data);

        if (!isValid) {
            return res.status(400).json({
                message: "Validation failed",
                errors
            });
        }

        const product = await updateProduct(
            id,
            data,
            req.files
        );

        return res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// Delete product
export const deleteProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await softDeleteProduct(id);

        return res.status(200).json({
            message: "Product deleted successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};


// Restore deleted product
export const restoreDeletedProduct = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await restoreProduct(id);

        return res.status(200).json({
            message: "Product restored successfully",
            product
        });

    } catch (error) {
        return handleError(res, error);
    }
};
