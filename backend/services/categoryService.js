import mongoose from "mongoose";
import Category from "../models/Category.js";
import Product from "../models/Product.js";

import { uploadImage, deleteImage } from "./imageService.js";

// Category image cleanup
const cleanupImage = async (image) => {
  if (!image?.publicId) return;

  try {
    await deleteImage(image.publicId);
  } catch (error) {
    console.error(
      "Category image cleanup failed:",
      image.publicId,
      error.message,
    );
  }
};

// Check whether database write definitely failed
const isDefiniteWriteFailure = (error) => {
  return (
    error.name === "ValidationError" ||
    error.code === 11000 ||
    error.statusCode === 409 ||
    error.statusCode === 404
  );
};

// 1. Create category
export const createCategory = async (data, file) => {
  const { name, description, isActive } = data;

  const normalizedName = name.trim();

  const existingCategory = await Category.findOne({
    name: normalizedName,
    isDeleted: false,
  }).collation({
    locale: "en",
    strength: 2,
  });

  if (existingCategory) {
    const error = new Error("Category already exists");
    error.statusCode = 409;
    throw error;
  }

  let uploadedImage = null;
  let writeStarted = false;

  try {
    if (file) {
      uploadedImage = await uploadImage(file.buffer, "camp-nou/categories");
    }

    writeStarted = true;

    const category = await Category.create({
      name: normalizedName,
      description: description?.trim() || "",
      isActive: isActive ?? true,
      image: uploadedImage,
    });

    return category;
  } catch (error) {
    if (!writeStarted || isDefiniteWriteFailure(error)) {
      await cleanupImage(uploadedImage);
    } else if (uploadedImage) {
      console.error(
        "Uncertain category write result. Image retained:",
        uploadedImage.publicId,
      );
    }

    throw error;
  }
};

// 2. Get categories
export const getCategories = async ({ page, limit, search }) => {
  const filter = {
    isDeleted: false,
  };

  // Search categories
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.name = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const skip = (page - 1) * limit;

  const [categories, totalCategories] = await Promise.all([
    Category.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Category.countDocuments(filter),
  ]);

  return {
    categories,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalCategories / limit),
      totalCategories,
      limit,
    },
  };
};

// 3. Update category
export const updateCategory = async (id, data, file) => {
  const { name, description, isActive } = data;

  const normalizedName = name.trim();

  // Check whether category exists
  const category = await Category.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  // Check duplicate category name
  const existingCategory = await Category.findOne({
    name: normalizedName,
    isDeleted: false,
    _id: { $ne: id },
  }).collation({
    locale: "en",
    strength: 2,
  });

  if (existingCategory) {
    const error = new Error("Category already exists");
    error.statusCode = 409;
    throw error;
  }

  const updateData = {
    name: normalizedName,
  };

  if (description !== undefined) {
    updateData.description = description.trim();
  }

  if (isActive !== undefined) {
    updateData.isActive = isActive;
  }

  const oldImage = category.image;

  let uploadedImage = null;
  let writeStarted = false;

  try {
    // Upload new image if provided
    if (file) {
      uploadedImage = await uploadImage(file.buffer, "camp-nou/categories");

      updateData.image = uploadedImage;
    }

    writeStarted = true;

    // Update category with concurrent update protection
    const updatedCategory = await Category.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
        __v: category.__v,
      },
      {
        $set: updateData,
        $inc: {
          __v: 1,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedCategory) {
      const error = new Error(
        "Category was modified or deleted. Please refresh and try again.",
      );

      error.statusCode = 409;

      throw error;
    }

    // Delete old image only after successful database update
    if (uploadedImage && oldImage?.publicId) {
      await cleanupImage(oldImage);
    }

    return updatedCategory;
  } catch (error) {
    if (!writeStarted || isDefiniteWriteFailure(error)) {
      await cleanupImage(uploadedImage);
    } else if (uploadedImage) {
      console.error(
        "Uncertain category update result. Image retained:",
        uploadedImage.publicId,
      );
    }

    throw error;
  }
};

// 4. Soft delete category and related products
export const softDeleteCategory = async (id) => {
  const session = await mongoose.startSession();

  try {
    const deletedCategory = await session.withTransaction(async () => {
      // Soft delete category
      const category = await Category.findOneAndUpdate(
        {
          _id: id,
          isDeleted: false,
        },
        {
          $set: {
            isDeleted: true,
            isActive: false,
          },
          $inc: {
            __v: 1,
          },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
      }

      // Cascade soft delete all related products
      await Product.updateMany(
        {
          category: id,
          isDeleted: false,
        },
        {
          $set: {
            isDeleted: true,
            isPublished: false,
          },
          $inc: {
            __v: 1,
          },
        },
        {
          session,
          runValidators: true,
        },
      );

      return category;
    });

    return deletedCategory;
  } finally {
    await session.endSession();
  }
};
