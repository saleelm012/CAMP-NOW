import Offer from "../models/Offer.js";

export const getApplicableOffers = async (productIds, categoryIds) => {
    const now = new Date();

    const offers = await Offer.find({
        isActive: true,
        isDeleted: false,
        startDate: { $lte: now },
        endDate: { $gt: now },

        $or: [
            {
                offerType: "product",
                productId: { $in: productIds }
            },
            {
                offerType: "category",
                categoryId: { $in: categoryIds }
            }
        ]
    }).lean();

    return offers;
};

export const getBestOffer = (product, offers) => {
    const productId = String(product._id);

    const categoryId = String(
        product.category?._id || product.category
    );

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

export const calculateProductPrice = (product, offers) => {
    const originalPrice = product.price;

    const bestOffer = getBestOffer(product, offers);

    const discountPercentage = bestOffer
        ? bestOffer.discountPercentage
        : 0;

    const discountAmount = Number(
        (originalPrice * discountPercentage / 100).toFixed(2)
    );

    const finalPrice = Number(
        (originalPrice - discountAmount).toFixed(2)
    );

    return {
        originalPrice,
        discountPercentage,
        discountAmount,
        finalPrice,
        appliedOffer: bestOffer
            ? {
                _id: bestOffer._id,
                name: bestOffer.name,
                offerType: bestOffer.offerType
            }
            : null
    };
};

export const applyPricingToProducts = async (products) => {

    if (products.length === 0) {
        return [];
    }

    const productIds = products.map((product) => product._id);

    const categoryIds = [
        ...new Set(
            products
                .map((product) => product.category?._id || product.category)
                .filter(Boolean)
                .map(String)
        )
    ];

    const offers = await getApplicableOffers(
        productIds,
        categoryIds
    );

    return products.map((product) => ({
        ...product,
        pricing: calculateProductPrice(product, offers)
    }));
};