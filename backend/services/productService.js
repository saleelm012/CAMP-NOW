import Product from "../models/Product.js";
import Category from "../models/Category.js";

import {
    uploadMultipleImages
} from "./imageService.js";

import {
    cleanupImages,
    cleanupFailedWrite
} from "../utils/productImageCleanup.js";


// Common error helper
const throwError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
};


// Validate active category
const validateCategory = async (category) => {

    const existingCategory = await Category.findOne({
        _id: category,
        isActive: true,
        isDeleted: false
    });

    if (!existingCategory) {
        throwError("Valid active category is required");
    }
};


// Calculate total stock
const calculateTotalStock = (variants) => {

    return variants.reduce(
        (total, variant) => total + variant.stock,
        0
    );
};


// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct = async (data, files = {}) => {

    const {
        name,
        description,
        category,
        price,
        variants,
        highlights,
        isPublished
    } = data;

    await validateCategory(category);

    const mainFiles = files.images || [];
    const variantFiles = files.variantImages || [];

    if (mainFiles.length < 1 || mainFiles.length > 5) {
        throwError("Product must contain 1 to 5 images");
    }

    // Validate variant image mapping
    const usedIndexes = new Set();

    for (const variant of variants) {

        const indexes = variant.imageIndexes ?? [];

        if (
            !Array.isArray(indexes) ||
            indexes.length > 5 ||
            new Set(indexes).size !== indexes.length ||
            indexes.some(index =>
                !Number.isInteger(index) ||
                index < 0 ||
                index >= variantFiles.length
            )
        ) {
            throwError("Invalid variant image mapping");
        }

        indexes.forEach(index => usedIndexes.add(index));
    }

    if (usedIndexes.size !== variantFiles.length) {
        throwError("Unassigned variant images");
    }

    const uploadedImages = [];

    let writeStarted = false;

    try {

        // Upload main product images
        const mainImages =
            await uploadMultipleImages(mainFiles);

        uploadedImages.push(...mainImages);

        // Upload variant images
        const variantImages =
            await uploadMultipleImages(variantFiles);

        uploadedImages.push(...variantImages);

        // Map images to variants
        const processedVariants = variants.map(variant => ({
            color: variant.color,
            colorCode: variant.colorCode,
            size: variant.size,
            stock: variant.stock,

            images: (variant.imageIndexes ?? []).map(
                index => variantImages[index]
            )
        }));

        // Database write starts
        writeStarted = true;

        const product = await Product.create({
            name,
            description,
            category,
            price,
            images: mainImages,
            variants: processedVariants,
            highlights: highlights ?? [],
            isPublished: isPublished ?? false
        });

        return product;

    } catch (error) {

        await cleanupFailedWrite(
            uploadedImages,
            error,
            writeStarted
        );

        throw error;
    }
};


// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getProducts = async ({ page, limit, search }) => {

    const filter = {
        isDeleted: false
    };

    // Search products
    if (search) {

        const escapedSearch = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.name = {
            $regex: escapedSearch,
            $options: "i"
        };
    }

    // Pagination
    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([

        Product.find(filter)
            .populate("category", "name isActive isDeleted")
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Product.countDocuments(filter)

    ]);

    const formattedProducts = products.map(product => ({

        ...product,

        totalStock: calculateTotalStock(product.variants)

    }));

    return {

        products: formattedProducts,

        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            totalProducts,
            limit
        }
    };
};


// ==========================================
// GET SINGLE PRODUCT
// ==========================================

export const getProductById = async (id) => {

    const product = await Product.findOne({
        _id: id,
        isDeleted: false
    })
        .populate("category", "name isActive isDeleted")
        .lean();

    if (!product) {
        throwError("Product not found", 404);
    }

    return {
        ...product,
        totalStock: calculateTotalStock(product.variants)
    };
};


// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct = async (id, data, files = {}) => {

    const product = await Product.findOne({
        _id: id,
        isDeleted: false
    });

    if (!product) {
        throwError("Product not found", 404);
    }

    // Validate product version
    if (!Number.isSafeInteger(data.__v) || data.__v < 0) {
        throwError("Valid product version is required");
    }

    // Prevent stale product updates
    if (product.__v !== data.__v) {

        throwError(
            "Product was modified. Please refresh and try again.",
            409
        );
    }

    const {
        name,
        description,
        category,
        price,
        variants,
        highlights,
        isPublished,
        existingImages = []
    } = data;

    await validateCategory(category);

    const mainFiles = files.images || [];
    const variantFiles = files.variantImages || [];

    // Collect existing product images
    const oldImages = new Map();

    for (const image of product.images) {
        oldImages.set(image.publicId, image.toObject());
    }

    for (const variant of product.variants) {

        for (const image of variant.images) {
            oldImages.set(image.publicId, image.toObject());
        }
    }

    // Resolve existing images
    const resolveExistingImages = (ids) => {

        if (
            !Array.isArray(ids) ||
            new Set(ids).size !== ids.length ||
            ids.some(id => !oldImages.has(id))
        ) {
            throwError("Invalid existing images");
        }

        return ids.map(id => oldImages.get(id));
    };

    const retainedMainImages =
        resolveExistingImages(existingImages);

    const mainImageCount =
        retainedMainImages.length + mainFiles.length;

    if (mainImageCount < 1 || mainImageCount > 5) {
        throwError("Product must contain 1 to 5 images");
    }

    // Validate variants before uploading
    const usedIndexes = new Set();
    const usedVariantIds = new Set();

    const preparedVariants = variants.map(variant => {

        const retainedImages = resolveExistingImages(
            variant.existingImages ?? []
        );

        const indexes = variant.imageIndexes ?? [];

        if (
            !Array.isArray(indexes) ||
            new Set(indexes).size !== indexes.length ||
            indexes.some(index =>
                !Number.isInteger(index) ||
                index < 0 ||
                index >= variantFiles.length
            )
        ) {
            throwError("Invalid variant image mapping");
        }

        if (retainedImages.length + indexes.length > 5) {
            throwError("Maximum 5 images per variant");
        }

        indexes.forEach(index => usedIndexes.add(index));

        const normalizedColor =
            variant.color.trim().toLowerCase();

        const normalizedSize =
            variant.size.trim().toUpperCase();

        let variantId;

        // Find existing color-size combination
        const matchingVariant = product.variants.find(
            item =>
                item.color === normalizedColor &&
                item.size === normalizedSize
        );

        // Preserve existing variant identity
        if (variant._id) {

            const existingVariant =
                product.variants.id(variant._id);

            if (!existingVariant) {
                throwError("Invalid variant ID");
            }

            if (
                existingVariant.color !== normalizedColor ||
                existingVariant.size !== normalizedSize
            ) {
                throwError(
                    "Create a new variant when changing color or size"
                );
            }

            variantId = existingVariant._id;

        } else if (matchingVariant) {

            // Preserve ID even if frontend omits it
            variantId = matchingVariant._id;
        }

        if (variantId) {

            const idString = String(variantId);

            if (usedVariantIds.has(idString)) {
                throwError("Duplicate variant ID");
            }

            usedVariantIds.add(idString);
        }

        return {
            ...(variantId ? { _id: variantId } : {}),
            color: normalizedColor,
            colorCode: variant.colorCode,
            size: normalizedSize,
            stock: variant.stock,
            retainedImages,
            indexes
        };
    });

    if (usedIndexes.size !== variantFiles.length) {
        throwError("Unassigned variant images");
    }

    const newlyUploaded = [];

    let writeStarted = false;

    try {

        // Upload new main images
        const newMainImages =
            await uploadMultipleImages(mainFiles);

        newlyUploaded.push(...newMainImages);

        // Upload new variant images
        const newVariantImages =
            await uploadMultipleImages(variantFiles);

        newlyUploaded.push(...newVariantImages);

        // Prepare updated variants
        const updatedVariants = preparedVariants.map(
            ({ retainedImages, indexes, ...variant }) => ({

                ...variant,

                images: [
                    ...retainedImages,
                    ...indexes.map(
                        index => newVariantImages[index]
                    )
                ]
            })
        );

        // Update product details
        product.name = name;
        product.description = description;
        product.category = category;
        product.price = price;

        product.images = [
            ...retainedMainImages,
            ...newMainImages
        ];

        product.variants = updatedVariants;

        if (highlights !== undefined) {
            product.highlights = highlights;
        }

        if (isPublished !== undefined) {
            product.isPublished = isPublished;
        }

        // Database write starts
        writeStarted = true;

        await product.save();

    } catch (error) {

        await cleanupFailedWrite(
            newlyUploaded,
            error,
            writeStarted
        );

        throw error;
    }

    // Collect images still used by the product
    const retainedIds = new Set(
        product.images.map(image => image.publicId)
    );

    for (const variant of product.variants) {

        for (const image of variant.images) {
            retainedIds.add(image.publicId);
        }
    }

    // Identify unused old images
    const removedIds = [...oldImages.keys()].filter(
        id => !retainedIds.has(id)
    );

    // Cleanup only after successful database update
    await cleanupImages(removedIds);

    return product;
};


// ==========================================
// SOFT DELETE PRODUCT
// ==========================================

export const softDeleteProduct = async (id) => {

    const product = await Product.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                isPublished: false
            },
            $inc: {
                __v: 1
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!product) {
        throwError("Product not found", 404);
    }

    return product;
};