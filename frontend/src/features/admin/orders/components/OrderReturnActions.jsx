
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Wallet,
} from "lucide-react";

const OrderReturnActions = ({
  canReviewReturn,
  canCompleteReturn,
  canProcessRefund,
  actionLoading,
  onApprove,
  onReject,
  onComplete,
  onRefund,
}) => {
  if (
    !canReviewReturn &&
    !canCompleteReturn &&
    !canProcessRefund
  ) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-5 shadow-sm sm:p-6">
      {/* Section Header */}

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 text-[#E5A8B0]">
          <RotateCcw size={19} />
        </div>

        <div>
          <h2 className="text-base font-bold tracking-tight text-white">
            Return & Refund Actions
          </h2>

          <p className="mt-0.5 text-xs text-neutral-400 sm:text-sm">
            Manage return requests, product returns and refunds.
          </p>
        </div>
      </div>

      {/* Action Buttons */}

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutral-800/80 pt-5">
        {/* Approve Return */}

        {canReviewReturn && (
          <>
            <button
              type="button"
              disabled={actionLoading}
              onClick={onApprove}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 size={17} />

              Approve Return
            </button>

            {/* Reject Return */}

            <button
              type="button"
              disabled={actionLoading}
              onClick={onReject}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-800/60 bg-red-950/40 px-4 py-2.5 text-sm font-bold text-red-400 transition hover:bg-red-900/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <XCircle size={17} />

              Reject Return
            </button>
          </>
        )}

        {/* Complete Return */}

        {canCompleteReturn && (
          <button
            type="button"
            disabled={actionLoading}
            onClick={onComplete}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PackageCheck size={17} />

            Complete Return
          </button>
        )}

        {/* Process Refund */}

        {canProcessRefund && (
          <button
            type="button"
            disabled={actionLoading}
            onClick={onRefund}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#8B1D2C]/25 transition hover:bg-[#A32335] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Wallet size={17} />

            Process Refund
          </button>
        )}
      </div>
    </section>
  );
};

export default OrderReturnActions;
