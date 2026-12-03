import assert from "node:assert/strict";

import {
  getBestOffer,
  calculateProductPrice,
} from "../services/pricingService.js";

const product = {
  _id: "product1",
  name: "Barcelona Away Jersey",
  category: "category1",
  price: 3499,
};

const productOffer = {
  _id: "offer1",
  name: "Barcelona Special Offer",
  offerType: "product",
  productId: "product1",
  discountPercentage: 30,
};

const categoryOffer = {
  _id: "offer2",
  name: "Football Jerseys Offer",
  offerType: "category",
  categoryId: "category1",
  discountPercentage: 15,
};

// Test 1 - Product Offer

assert.equal(calculateProductPrice(product, [productOffer]).finalPrice, 2449.3);

console.log("Test 1 Passed: Product Offer");

// Test 2 - Category Offer

assert.equal(
  calculateProductPrice(product, [categoryOffer]).finalPrice,
  2974.15,
);

console.log("Test 2 Passed: Category Offer");

// Test 3 - Both Offers

assert.equal(
  getBestOffer(product, [productOffer, categoryOffer])._id,
  "offer1",
);

console.log("Test 3 Passed: Best Offer Selection");

// Test 4 - Equal Discounts

const equalCategoryOffer = {
  ...categoryOffer,
  discountPercentage: 30,
};

assert.equal(
  getBestOffer(product, [equalCategoryOffer, productOffer])._id,
  "offer1",
);

console.log("Test 4 Passed: Equal Discount Priority");

// Test 5 - No Offer

const noOfferPricing = calculateProductPrice(product, []);

assert.equal(noOfferPricing.finalPrice, 3499);
assert.equal(noOfferPricing.discountPercentage, 0);
assert.equal(noOfferPricing.appliedOffer, null);

console.log("Test 5 Passed: No Offer");

// Test 6 - Higher Category Offer

const higherCategoryOffer = {
  ...categoryOffer,
  discountPercentage: 40,
};

assert.equal(
  calculateProductPrice(product, [productOffer, higherCategoryOffer])
    .finalPrice,
  2099.4,
);

console.log("Test 6 Passed: Higher Category Offer");

// Test 7 - Unrelated Product Offer

const unrelatedOffer = {
  ...productOffer,
  productId: "product2",
};

assert.equal(calculateProductPrice(product, [unrelatedOffer]).finalPrice, 3499);

console.log("Test 7 Passed: Unrelated Offer");

console.log("\nAll Pricing Unit Tests Passed!");
