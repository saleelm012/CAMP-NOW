import mongoose from "mongoose";

import { validateOffer } from "../validators/offerValidator.js";

import {
  createOffer,
  getOffers,
  getOfferById,
  updateOffer,
  updateOfferStatus,
  deleteOffer,
} from "../services/offerService.js";

// Common error handler

const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Offer validation failed",
    });
  }

  if (error.name === "VersionError" || error.name === "DocumentNotFoundError") {
    return res.status(409).json({
      message: "Offer was modified. Please refresh and try again.",
    });
  }

  if ([400, 404, 409].includes(error.statusCode)) {
    return res.status(error.statusCode).json({
      message: error.message,
    });
  }

  console.error("Offer controller error:", error);

  return res.status(500).json({
    message: "Internal server error",
  });
};

// Create offer

export const addOffer = async (req, res) => {
  try {
    const validation = validateOffer(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        message: "Invalid offer data",
        errors: validation.errors,
      });
    }

    const offer = await createOffer(req.body);

    return res.status(201).json({
      message: "Offer created successfully",
      offer,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// List offers

export const listOffers = async (req, res) => {
  try {
    const { page = "1", limit = "10", search = "" } = req.query;

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^\d+$/.test(page) ||
      !/^\d+$/.test(limit)
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100 ||
      !Number.isSafeInteger((pageNumber - 1) * limitNumber)
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    if (typeof search !== "string" || search.length > 150) {
      return res.status(400).json({
        message: "Invalid search value",
      });
    }

    const data = await getOffers({
      page: pageNumber,
      limit: limitNumber,
      search: search.trim(),
    });

    return res.status(200).json(data);
  } catch (error) {
    return handleError(res, error);
  }
};

// Get single offer

export const getSingleOffer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid offer ID",
      });
    }

    const offer = await getOfferById(id);

    return res.status(200).json({
      offer,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Edit offer

export const editOffer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid offer ID",
      });
    }

    const validation = validateOffer(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        message: "Invalid offer data",
        errors: validation.errors,
      });
    }

    const offer = await updateOffer(id, req.body);

    return res.status(200).json({
      message: "Offer updated successfully",
      offer,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Activate or deactivate offer

export const changeOfferStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const { isActive, __v } = req.body ?? {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid offer ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "Active status must be a boolean",
      });
    }

    const offer = await updateOfferStatus(id, isActive, __v);

    return res.status(200).json({
      message: isActive
        ? "Offer activated successfully"
        : "Offer deactivated successfully",
      offer,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Soft delete offer

export const removeOffer = async (req, res) => {
  try {
    const { id } = req.params;

    const { __v } = req.body ?? {};

    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        message: "Invalid offer ID",
      });
    }

    await deleteOffer(id, __v);

    return res.status(200).json({
      message: "Offer deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};
