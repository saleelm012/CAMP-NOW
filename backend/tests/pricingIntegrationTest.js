import "dotenv/config";
import mongoose from "mongoose";
import assert from "node:assert/strict";

import Product from "../models/Product.js";
import Offer from "../models/Offer.js";

import {
  getApplicableOffers,
  applyPricingToProducts,
} from "../services/pricingService.js";

const runTests = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully\n");

    // Fetch available products

    const products = await Product.find({
      isDeleted: false,
      isPublished: true,
    }).lean();

    assert.ok(
      products.length > 0,
      "No published products available for testing",
    );

    console.log("Total Products:", products.length);

    const productIds = products.map((product) => product._id);

    const categoryIds = products.map((product) => product.category);

    // Fetch applicable offers

    const offers = await getApplicableOffers(productIds, categoryIds);

    console.log("Applicable Offers:", offers.length);

    const now = new Date();

    // Test 1 - Active offers

    assert.ok(offers.every((offer) => offer.isActive === true));

    console.log("Test 1 Passed: Active Offers");

    // Test 2 - Deleted offers

    assert.ok(offers.every((offer) => offer.isDeleted === false));

    console.log("Test 2 Passed: Deleted Offers Excluded");

    // Test 3 - Expired offers

    assert.ok(offers.every((offer) => offer.endDate > now));

    console.log("Test 3 Passed: Expired Offers Excluded");

    // Test 4 - Upcoming offers

    assert.ok(offers.every((offer) => offer.startDate <= now));

    console.log("Test 4 Passed: Upcoming Offers Excluded");

    // Test 5 - Multiple products

    const pricedProducts = await applyPricingToProducts(products);

    assert.equal(pricedProducts.length, products.length);

    console.log("Test 5 Passed: Multiple Products");

    // Test 6 - Final price validation

    for (const product of pricedProducts) {
      assert.ok(product.pricing);

      assert.equal(product.pricing.originalPrice, product.price);

      assert.ok(product.pricing.finalPrice <= product.price);

      assert.ok(product.pricing.finalPrice >= 0);
    }

    console.log("Test 6 Passed: Price Validation");

    // Display pricing results

    console.table(
      pricedProducts.map((product) => ({
        Product: product.name,
        OriginalPrice: product.pricing.originalPrice,
        Discount: `${product.pricing.discountPercentage}%`,
        FinalPrice: product.pricing.finalPrice,
        Offer: product.pricing.appliedOffer?.name || "No Offer",
      })),
    );

    // Display existing offers for verification

    const allOffers = await Offer.find({
      $or: [
        { productId: { $in: productIds } },
        { categoryId: { $in: categoryIds } },
      ],
    }).lean();

    console.table(
      allOffers.map((offer) => ({
        Name: offer.name,
        Active: offer.isActive,
        Deleted: offer.isDeleted,
        Started: offer.startDate <= now,
        Expired: offer.endDate <= now,
      })),
    );

    console.log("\nAll Integration Checks Passed!");
  } catch (error) {
    console.error("Integration Test Failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB Disconnected");
  }
};

runTests();
