import { ArrowDownLeft, ArrowUpRight, Gift, Wallet } from "lucide-react";

import {
  formatWalletAmount,
  formatWalletDate,
  formatTransactionAmount,
  getTransactionTypeLabel,
  getTransactionSourceLabel,
} from "../utils/walletUtils";

// Wallet Transaction Item

const WalletTransactionItem = ({ transaction }) => {
  if (!transaction) return null;

  // Determine Transaction Type

  const isCredit = transaction.type === "credit";

  const isDebit = transaction.type === "debit";

  // Determine Transaction Icon

  const TransactionIcon =
    isCredit && transaction.source === "referral"
      ? Gift
      : isCredit
        ? ArrowDownLeft
        : isDebit
          ? ArrowUpRight
          : Wallet;

  // Transaction Color Styles

  const iconStyles = isCredit
    ? "bg-emerald-50 text-emerald-600 border-emerald-100"
    : isDebit
      ? "bg-red-50 text-red-600 border-red-100"
      : "bg-neutral-100 text-neutral-600 border-neutral-200";

  const amountStyles = isCredit
    ? "text-emerald-600"
    : isDebit
      ? "text-red-600"
      : "text-neutral-700";

  const badgeStyles = isCredit
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : isDebit
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-neutral-200 bg-neutral-100 text-neutral-700";

  return (
    <article className="flex items-start gap-3.5 px-4 py-5 transition-colors hover:bg-neutral-50/80 sm:items-center sm:gap-4 sm:px-6">
      {/* Transaction Icon */}

      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border sm:h-12 sm:w-12 ${iconStyles}`}
      >
        <TransactionIcon size={20} />
      </div>

      {/* Transaction Information */}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold text-neutral-900">
            {getTransactionSourceLabel(transaction.source)}
          </h3>

          {/* Transaction Type */}

          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyles}`}
          >
            {getTransactionTypeLabel(transaction.type)}
          </span>
        </div>

        {/* Transaction Date */}

        <p className="mt-1 text-xs font-medium text-neutral-500">
          {formatWalletDate(transaction.createdAt)}
        </p>

        {/* Transaction Description */}

        {transaction.description && (
          <p className="mt-1.5 wrap-break-word text-xs leading-relaxed text-neutral-600">
            {transaction.description}
          </p>
        )}
      </div>

      {/* Transaction Amount */}

      <div className="min-w-0 max-w-[45%] shrink-0 text-right">
        <p
          className={`break-all text-sm font-extrabold tabular-nums sm:text-base ${amountStyles}`}
        >
          {formatTransactionAmount(transaction.amount, transaction.type)}
        </p>

        {/* Balance After Transaction */}

        <p className="mt-1 wrap-break-word text-xs font-medium text-neutral-500 tabular-nums">
          Balance: {formatWalletAmount(transaction.balanceAfter)}
        </p>
      </div>
    </article>
  );
};

export default WalletTransactionItem;
