import Offer from "../models/Offer.js";

// Get Applicable Offers

export const getApplicableOffers = async (
  productIds,
  categoryIds,
  session = null,
) => {
  const now = new Date();

  const offers = await Offer.find({
    isActive: true,
    isDeleted: false,
    startDate: { $lte: now },
    endDate: { $gt: now },

    $or: [
      {
        offerType: "product",
        productId: { $in: productIds },
      },
      {
        offerType: "category",
        categoryId: { $in: categoryIds },
      },
    ],
  })
    .session(session)
    .lean();

  return offers;
};

// Get Best Offer

export const getBestOffer = (product, offers) => {
  const productId = String(product._id);

  const categoryId = String(product.category?._id || product.category);

  const matchingOffers = offers.filter((offer) => {
    if (offer.offerType === "product") {
      return String(offer.productId) === productId;
    }

    if (offer.offerType === "category") {
      return String(offer.categoryId) === categoryId;
    }

    return false;
  });

  if (matchingOffers.length === 0) {
    return null;
  }

  return matchingOffers.reduce((best, current) => {
    if (current.discountPercentage > best.discountPercentage) {
      return current;
    }

    if (
      current.discountPercentage === best.discountPercentage &&
      current.offerType === "product" &&
      best.offerType === "category"
    ) {
      return current;
    }

    return best;
  });
};

// Calculate Product Price

export const calculateProductPrice = (product, offers) => {
  const originalPrice = product.price;

  const bestOffer = getBestOffer(product, offers);

  const discountPercentage = bestOffer ? bestOffer.discountPercentage : 0;

  const discountAmount = Number(
    ((originalPrice * discountPercentage) / 100).toFixed(2),
  );

  const finalPrice = Number((originalPrice - discountAmount).toFixed(2));

  return {
    originalPrice,
    discountPercentage,
    discountAmount,
    finalPrice,
    appliedOffer: bestOffer
      ? {
          _id: bestOffer._id,
          name: bestOffer.name,
          offerType: bestOffer.offerType,
        }
      : null,
  };
};

// Apply Pricing to Products

export const applyPricingToProducts = async (products, session = null) => {
  if (products.length === 0) {
    return [];
  }

  const productIds = products.map((product) => product._id);

  const categoryIds = [
    ...new Set(
      products
        .map((product) => product.category?._id || product.category)
        .filter(Boolean)
        .map(String),
    ),
  ];

  const offers = await getApplicableOffers(productIds, categoryIds, session);

  return products.map((product) => ({
    ...product,
    pricing: calculateProductPrice(product, offers),
  }));
};
