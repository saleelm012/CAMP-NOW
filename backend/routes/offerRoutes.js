import express from "express";

import {
  addOffer,
  listOffers,
  getSingleOffer,
  editOffer,
  changeOfferStatus,
  removeOffer,
} from "../controllers/offerController.js";

import protectAdmin from "../middlewares/adminMiddleware.js";

const router = express.Router();

// Protect all offer management routes

router.use(protectAdmin);

// Create offer

router.post("/", addOffer);

// Get all offers

router.get("/", listOffers);

// Get single offer

router.get("/:id", getSingleOffer);

// Edit offer

router.patch("/:id", editOffer);

// Activate or deactivate offer

router.patch("/:id/status", changeOfferStatus);

// Soft delete offer

router.delete("/:id", removeOffer);

export default router;
