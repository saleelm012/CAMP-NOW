import Category from "../models/Category.js";
import Product from "../models/Product.js";

export const getCustomerCategories = async () => {
  const categories = await Category.find({
    isActive: true,
    isDeleted: false,
  })
    .select("name description image.url")
    .sort({ name: 1 })
    .lean();

  const categoryIds = categories.map((category) => category._id);

  const productCounts = await Product.aggregate([
    {
      $match: {
        category: { $in: categoryIds },
        isPublished: true,
        isDeleted: false,
        variants: {
          $elemMatch: {
            stock: { $gt: 0 },
          },
        },
      },
    },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ]);

  const countMap = new Map(
    productCounts.map((item) => [String(item._id), item.count]),
  );

  return categories.map((category) => ({
    ...category,

    image: category.image?.url ? { url: category.image.url } : null,

    productCount: countMap.get(String(category._id)) || 0,
  }));
};
