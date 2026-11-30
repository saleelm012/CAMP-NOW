import express from "express";

import protectAdmin from "../middlewares/adminMiddleware.js";

import {
    addCategory,
    listCategories,
    editCategory,
    deleteCategory
} from "../controllers/categoryController.js";

const router = express.Router();

router.use(protectAdmin);

router.post("/", addCategory);

router.get("/", listCategories);

router.patch("/:id", editCategory);

router.delete("/:id", deleteCategory);

export default router;