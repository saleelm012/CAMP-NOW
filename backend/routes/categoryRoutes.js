import express from "express";

import protectAdmin from "../middlewares/adminMiddleware.js";
import categoryUpload from "../middlewares/categoryUploadMiddleware.js";

import {
  addCategory,
  listCategories,
  editCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

const router = express.Router();

router.use(protectAdmin);

router.post("/", categoryUpload, addCategory);

router.get("/", listCategories);

router.patch("/:id", categoryUpload, editCategory);

router.delete("/:id", deleteCategory);

export default router;
