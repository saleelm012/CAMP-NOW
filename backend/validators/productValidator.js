import mongoose from "mongoose";

export const validateProduct = (data) => {

    const {
        name,
        description,
        category,
        price,
        variants,
        highlights,
        isPublished
    } = data || {};

    const errors = {};

    // Product name validation
    if (typeof name !== "string" || !name.trim()) {
        errors.name = "Product name is required";
    } else if (name.trim().length < 2 || name.trim().length > 150) {
        errors.name = "Product name must contain 2 to 150 characters";
    }

    // Description validation
    if (typeof description !== "string" || !description.trim()) {
        errors.description = "Product description is required";
    } else if (description.trim().length > 3000) {
        errors.description = "Description must not exceed 3000 characters";
    }

    // Category validation
    if (
        typeof category !== "string" ||
        !mongoose.isObjectIdOrHexString(category)
    ) {
        errors.category = "Valid category is required";
    }

    // Price validation
    if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 1
    ) {
        errors.price = "Price must be a valid number greater than or equal to 1";
    }

    // Variants validation
    if (!Array.isArray(variants) || variants.length === 0) {

        errors.variants = "At least one variant is required";

    } else {

        const combinations = new Set();

        variants.forEach((variant, index) => {

            const field = `variants.${index}`;

            if (
                !variant ||
                typeof variant !== "object" ||
                Array.isArray(variant)
            ) {
                errors[field] = "Invalid variant";
                return;
            }

            const { color, colorCode, size, stock } = variant;

            const validColor =
                typeof color === "string" &&
                color.trim().length > 0 &&
                color.trim().length <= 50;

            const validSize =
                typeof size === "string" &&
                size.trim().length > 0 &&
                size.trim().length <= 30;

            // Color validation
            if (!validColor) {
                errors[`${field}.color`] = "Valid color is required";
            }

            // Color code validation
            if (
                colorCode !== undefined &&
                colorCode !== null &&
                (
                    typeof colorCode !== "string" ||
                    !/^#[0-9A-Fa-f]{6}$/.test(colorCode.trim())
                )
            ) {
                errors[`${field}.colorCode`] = "Invalid HEX color code";
            }

            // Size validation
            if (!validSize) {
                errors[`${field}.size`] = "Valid size is required";
            }

            // Stock validation
            if (!Number.isSafeInteger(stock) || stock < 0) {
                errors[`${field}.stock`] =
                    "Stock must be a non-negative integer";
            }

            // Duplicate color-size validation
            if (validColor && validSize) {

                const combination = JSON.stringify([
                    color.trim().toLowerCase(),
                    size.trim().toUpperCase()
                ]);

                if (combinations.has(combination)) {
                    errors[field] = "Duplicate color and size combination";
                }

                combinations.add(combination);
            }

        });
    }

    // Highlights validation
    if (highlights !== undefined) {

        if (
            !Array.isArray(highlights) ||
            highlights.some(
                item => typeof item !== "string" || !item.trim()
            )
        ) {
            errors.highlights = "Highlights must be an array of valid strings";
        }
    }

    // Publication status validation
    if (
        isPublished !== undefined &&
        typeof isPublished !== "boolean"
    ) {
        errors.isPublished = "Publication status must be a boolean";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};