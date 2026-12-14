import {
  RotateCcw,
  Clock,
  CheckCircle2,
  XCircle,
  PackageCheck,
  CalendarDays,
} from "lucide-react";

import { formatOrderDate } from "../../utils/orderStatusUtils";

// Return Status Configuration

const RETURN_STATUS_CONFIG = {
  requested: {
    label: "Return Requested",
    description:
      "Your return request has been submitted and is awaiting review.",
    icon: Clock,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },

  approved: {
    label: "Return Approved",
    description:
      "Your return request has been approved. The return process will continue.",
    icon: CheckCircle2,
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },

  rejected: {
    label: "Return Rejected",
    description: "Your return request has been reviewed and rejected.",
    icon: XCircle,
    className: "border-red-200 bg-red-50 text-red-700",
  },

  completed: {
    label: "Return Completed",
    description: "The return process for your order has been completed.",
    icon: PackageCheck,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
};

const OrderReturnStatus = ({ order }) => {
  const returnRequest = order?.returnRequest;

  // Hide Section When No Return Request Exists

  if (
    !returnRequest ||
    !Object.hasOwn(RETURN_STATUS_CONFIG, returnRequest.status)
  ) {
    return null;
  }

  // Get Current Return Status Configuration

  const statusConfig = RETURN_STATUS_CONFIG[returnRequest.status];

  const StatusIcon = statusConfig.icon;

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <RotateCcw size={18} />
        </div>

        <h2 className="text-base font-bold tracking-tight text-neutral-900">
          Return Status
        </h2>
      </div>

      {/* Section Content */}

      <div className="space-y-4 p-5 sm:p-6">
        {/* Current Return Status */}

        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${statusConfig.className}`}
        >
          <StatusIcon size={20} className="mt-0.5 shrink-0" />

          <div className="min-w-0">
            <h3 className="text-sm font-bold">{statusConfig.label}</h3>

            <p className="mt-1 text-xs leading-relaxed">
              {statusConfig.description}
            </p>
          </div>
        </div>

        {/* Return Reason */}

        {returnRequest.reason && (
          <div className="space-y-1.5 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-3.5">
            <h3 className="text-xs font-semibold text-neutral-500">
              Return Reason
            </h3>

            <p className="break-words text-sm font-medium text-neutral-800">
              {returnRequest.reason}
            </p>
          </div>
        )}

        {/* Admin Review Note */}

        {returnRequest.adminNote &&
          ["approved", "rejected", "completed"].includes(
            returnRequest.status,
          ) && (
            <div className="space-y-1.5 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-3.5">
              <h3 className="text-xs font-semibold text-neutral-500">
                {returnRequest.status === "rejected"
                  ? "Rejection Reason"
                  : "Admin Note"}
              </h3>

              <p className="break-words text-sm font-medium text-neutral-800">
                {returnRequest.adminNote}
              </p>
            </div>
          )}

        {/* Return Dates */}

        <div className="space-y-3 border-t border-neutral-100 pt-4">
          {/* Requested Date */}

          {returnRequest.requestedAt && (
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-neutral-500">
                <CalendarDays size={15} className="text-neutral-400" />
                Requested on
              </span>

              <span className="text-right text-sm font-semibold text-neutral-800">
                {formatOrderDate(returnRequest.requestedAt)}
              </span>
            </div>
          )}

          {/* Reviewed Date */}

          {returnRequest.reviewedAt && (
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-neutral-500">
                <CalendarDays size={15} className="text-neutral-400" />
                Reviewed on
              </span>

              <span className="text-right text-sm font-semibold text-neutral-800">
                {formatOrderDate(returnRequest.reviewedAt)}
              </span>
            </div>
          )}

          {/* Completed Date */}

          {returnRequest.completedAt && (
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-neutral-500">
                <CalendarDays size={15} className="text-neutral-400" />
                Completed on
              </span>

              <span className="text-right text-sm font-semibold text-neutral-800">
                {formatOrderDate(returnRequest.completedAt)}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default OrderReturnStatus;
