import { useNavigate } from "react-router-dom";

import { AlertCircle, RefreshCw, ArrowLeft } from "lucide-react";

const OrderDetailsError = ({ error, onRetry }) => {
  const navigate = useNavigate();

  return (
    <section
      role="alert"
      className="flex flex-col items-center rounded-3xl border border-neutral-200/80 bg-white px-6 py-14 text-center shadow-sm"
    >
      {/* Error Icon */}

      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]">
        <AlertCircle size={28} />
      </div>

      {/* Error Message */}

      <h2 className="text-xl font-extrabold tracking-tight text-neutral-900">
        Unable to Load Order Details
      </h2>

      <p className="mt-2.5 max-w-md break-words text-sm leading-relaxed text-neutral-500">
        {error || "Something went wrong while retrieving your order details."}
      </p>

      {/* Action Buttons */}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate("/my-orders")}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900"
        >
          <ArrowLeft size={16} />
          Back to My Orders
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    </section>
  );
};

export default OrderDetailsError;
