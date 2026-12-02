import Offer from "../models/Offer.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

const throwError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;

  throw error;
};

// Validate offer version

const validateOfferVersion = (offer, version) => {
  if (!Number.isSafeInteger(version) || version < 0) {
    throwError("A valid offer version is required");
  }

  if (offer.__v !== version) {
    throwError("Offer was modified. Please refresh and try again.", 409);
  }
};

// Validate offer target

const validateOfferTarget = async (data) => {
  if (data.offerType === "product") {
    const product = await Product.findOne({
      _id: data.productId,
      isDeleted: false,
    });

    if (!product) {
      throwError("Product not found", 404);
    }
  } else if (data.offerType === "category") {
    const category = await Category.findOne({
      _id: data.categoryId,
      isDeleted: false,
      isActive: true,
    });

    if (!category) {
      throwError("Active category not found", 404);
    }
  }
};

// Prepare offer data

const prepareOfferData = (data) => {
  return {
    name: data.name.trim(),
    offerType: data.offerType,

    productId: data.offerType === "product" ? data.productId : null,

    categoryId: data.offerType === "category" ? data.categoryId : null,

    discountPercentage: data.discountPercentage,
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
  };
};

// Validate activation

const validateActivation = (isActive, endDate) => {
  if (isActive && new Date(endDate) <= new Date()) {
    throwError("An expired offer cannot be activated");
  }
};

// Create offer

export const createOffer = async (data) => {
  await validateOfferTarget(data);

  const offerData = prepareOfferData(data);

  const isActive = data.isActive ?? true;

  validateActivation(isActive, offerData.endDate);

  const offer = await Offer.create({
    ...offerData,
    isActive,
  });

  return offer;
};

// Get all offers

export const getOffers = async ({ page, limit, search }) => {
  const filter = {
    isDeleted: false,
  };

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.name = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const skip = (page - 1) * limit;

  const [offers, totalOffers] = await Promise.all([
    Offer.find(filter)
      .populate("productId", "name price isPublished isDeleted")
      .populate("categoryId", "name isActive isDeleted")
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Offer.countDocuments(filter),
  ]);

  return {
    offers,

    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalOffers / limit),
      totalOffers,
      limit,
    },
  };
};

// Get single offer

export const getOfferById = async (id) => {
  const offer = await Offer.findOne({
    _id: id,
    isDeleted: false,
  })
    .populate("productId", "name price isPublished isDeleted")
    .populate("categoryId", "name isActive isDeleted")
    .lean();

  if (!offer) {
    throwError("Offer not found", 404);
  }

  return offer;
};

// Update offer

export const updateOffer = async (id, data) => {
  const offer = await Offer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!offer) {
    throwError("Offer not found", 404);
  }

  validateOfferVersion(offer, data.__v);

  await validateOfferTarget(data);

  const offerData = prepareOfferData(data);

  const isActive = data.isActive ?? offer.isActive;

  validateActivation(isActive, offerData.endDate);

  Object.assign(offer, offerData, {
    isActive,
  });

  await offer.save();

  return offer;
};

// Activate or deactivate offer

export const updateOfferStatus = async (id, isActive, version) => {
  const offer = await Offer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!offer) {
    throwError("Offer not found", 404);
  }

  validateOfferVersion(offer, version);

  if (isActive) {
    validateActivation(true, offer.endDate);

    await validateOfferTarget(offer);
  }

  offer.isActive = isActive;

  await offer.save();

  return offer;
};

// Soft delete offer

export const deleteOffer = async (id, version) => {
  const existingOffer = await Offer.findOne({
    _id: id,
    isDeleted: false,
  });

  if (!existingOffer) {
    throwError("Offer not found", 404);
  }

  validateOfferVersion(existingOffer, version);

  const offer = await Offer.findOneAndUpdate(
    {
      _id: id,
      isDeleted: false,
      __v: version,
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
    },
  );

  if (!offer) {
    throwError("Offer was modified. Please refresh and try again.", 409);
  }

  return offer;
};
