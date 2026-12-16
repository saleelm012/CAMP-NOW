import mongoose from "mongoose";

const walletTransactionSchema = new mongoose.Schema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
      immutable: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    source: {
      type: String,
      enum: ["refund", "purchase", "referral"],
      required: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },

    referenceId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
    },

    balanceBefore: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
  },
);

walletTransactionSchema.index({
  user: 1,
  createdAt: -1,
  _id: -1,
});

const WalletTransaction = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema,
);

export default WalletTransaction;