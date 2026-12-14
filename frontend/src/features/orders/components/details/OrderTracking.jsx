import {
  Package,
  CheckCircle2,
  Truck,
  MapPin,
  PackageCheck,
  XCircle,
  RotateCcw,
} from "lucide-react";

import { getOrderTrackingSteps } from "../../utils/orderTrackingUtils";

import { formatOrderDate } from "../../utils/orderStatusUtils";

// Tracking Stage Icons

const TRACKING_ICONS = {
  pending: Package,
  confirmed: CheckCircle2,
  shipped: Truck,
  out_for_delivery: MapPin,
  delivered: PackageCheck,
  cancelled: XCircle,
  returned: RotateCcw,
};

// Tracking Stage Styles

const getStageStyles = (step) => {
  if (step.status === "cancelled") {
    return "border-red-500 bg-red-50 text-red-600";
  }

  if (step.status === "returned") {
    return "border-slate-500 bg-slate-100 text-slate-600";
  }

  if (step.isCompleted || (step.status === "delivered" && step.isCurrent)) {
    return "border-emerald-500 bg-emerald-50 text-emerald-600";
  }

  if (step.isCurrent) {
    return "border-blue-500 bg-blue-50 text-blue-600";
  }

  return "border-slate-200 bg-slate-50 text-slate-400";
};

// Order Tracking Component

const OrderTracking = ({ order }) => {
  const steps = getOrderTrackingSteps(order);

  if (steps.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
      {/* Section Header */}

      <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
          <Truck size={19} />
        </div>

        <div>
          <h2 className="text-base font-bold tracking-tight text-neutral-900">
            Order Tracking
          </h2>
          <p className="text-xs text-neutral-500">
            Progress milestones for your order
          </p>
        </div>
      </div>

      {/* Tracking Timeline */}

      <ol className="p-5 sm:p-6">
        {steps.map((step, index) => {
          const StepIcon = TRACKING_ICONS[step.status] || Package;

          const isLastStep = index === steps.length - 1;

          const isReached = step.isCompleted || step.isCurrent;

          const isDelivered = step.status === "delivered" && step.isCurrent;

          const isCancelled = step.status === "cancelled";

          const isReturned = step.status === "returned";

          return (
            <li
              key={step.status}
              aria-current={step.isCurrent ? "step" : undefined}
              className={`relative flex gap-4 ${!isLastStep ? "pb-8" : ""}`}
            >
              {/* Timeline Connector */}

              {!isLastStep && (
                <div
                  aria-hidden="true"
                  className={`absolute bottom-0 left-[19px] top-10 w-0.5 ${
                    step.isCompleted ? "bg-emerald-500" : "bg-neutral-200"
                  }`}
                />
              )}

              {/* Stage Icon */}

              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 shadow-2xs ${getStageStyles(
                  step,
                )}`}
              >
                <StepIcon size={18} />
              </div>

              {/* Stage Information */}

              <div className="min-w-0 flex-1 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={`text-sm font-bold ${
                      isCancelled
                        ? "text-red-600"
                        : isReached
                          ? "text-neutral-900"
                          : "text-neutral-400"
                    }`}
                  >
                    {step.label}
                  </h3>

                  {/* Current Status */}

                  {step.isCurrent &&
                    !isDelivered &&
                    !isCancelled &&
                    !isReturned && (
                      <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        Current Status
                      </span>
                    )}

                  {/* Delivered Status */}

                  {isDelivered && (
                    <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Completed
                    </span>
                  )}
                </div>

                {/* Stage Description */}

                {isReached && (
                  <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                    {step.description}
                  </p>
                )}

                {/* Status Change Date */}

                {isReached && step.changedAt && (
                  <p className="mt-1.5 text-xs font-semibold text-neutral-600">
                    {formatOrderDate(step.changedAt)}
                  </p>
                )}

                {/* Upcoming Stage */}

                {step.isUpcoming && (
                  <p className="mt-1 text-xs text-neutral-400">
                    Awaiting update
                  </p>
                )}

                {/* Cancellation Reason */}

                {isCancelled && order.cancellation?.reason && (
                  <div className="mt-3 rounded-xl border border-red-200/80 bg-red-50/90 p-3.5">
                    <p className="text-xs font-bold text-red-700">
                      Cancellation Reason
                    </p>

                    <p className="mt-1 break-words text-xs leading-relaxed text-red-600">
                      {order.cancellation.reason}
                    </p>
                  </div>
                )}

                {/* Return Reason */}

                {isReturned && order.returnRequest?.reason && (
                  <div className="mt-3 rounded-xl border border-neutral-200/80 bg-[#FBFBFC] p-3.5">
                    <p className="text-xs font-bold text-neutral-700">
                      Return Reason
                    </p>

                    <p className="mt-1 break-words text-xs leading-relaxed text-neutral-600">
                      {order.returnRequest.reason}
                    </p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default OrderTracking;
