import Category from "../models/Category.js";


// 1. Create category
export const createCategory = async (data) => {

    const { name, description, isActive } = data;

    const normalizedName = name.trim();

    const existingCategory = await Category.findOne({
        name: normalizedName
    }).collation({
        locale: "en",
        strength: 2
    });

    if (existingCategory) {
        const error = new Error("Category already exists");
        error.statusCode = 409;
        throw error;
    }

    const category = await Category.create({
        name: normalizedName,
        description: description?.trim() || "",
        isActive: isActive ?? true
    });

    return category;
};


// 2. Get categories
export const getCategories = async ({ page, limit, search }) => {

    const filter = {
        isDeleted: false
    };

    // Search categories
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

    const skip = (page - 1) * limit;

    const [categories, totalCategories] = await Promise.all([

        Category.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Category.countDocuments(filter)

    ]);

    return {
        categories,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalCategories / limit),
            totalCategories,
            limit
        }
    };
};


// 3. Update category
export const updateCategory = async (id, data) => {

    const { name, description, isActive } = data;

    const normalizedName = name.trim();

    // Check whether category exists
    const category = await Category.findOne({
        _id: id,
        isDeleted: false
    });

    if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    // Check duplicate category name
    const existingCategory = await Category.findOne({
        name: normalizedName,
        _id: { $ne: id }
    }).collation({
        locale: "en",
        strength: 2
    });

    if (existingCategory) {
        const error = new Error("Category already exists");
        error.statusCode = 409;
        throw error;
    }

    const updateData = {
        name: normalizedName
    };

    if (description !== undefined) {
        updateData.description = description.trim();
    }

    if (isActive !== undefined) {
        updateData.isActive = isActive;
    }

    // Update category
    const updatedCategory = await Category.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!updatedCategory) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    return updatedCategory;
};

// 4. Soft delete category
export const softDeleteCategory = async (id) => {

    const category = await Category.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                isActive: false
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    return category;
};