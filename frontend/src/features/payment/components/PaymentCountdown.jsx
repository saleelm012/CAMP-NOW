import { Clock3, AlertCircle } from "lucide-react";

const PaymentCountdown = ({ formattedTime, isExpired }) => {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        isExpired ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isExpired ? (
            <AlertCircle size={24} className="text-red-600" />
          ) : (
            <Clock3 size={24} className="text-amber-600" />
          )}

          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              {isExpired
                ? "Reservation Expired"
                : "Complete your payment within"}
            </h3>

            <p className="mt-1 text-xs text-gray-600">
              {isExpired
                ? "Payment confirmation is no longer available."
                : "Your items are temporarily reserved."}
            </p>
          </div>
        </div>

        <span
          className={`text-2xl font-bold tabular-nums ${
            isExpired ? "text-red-600" : "text-amber-700"
          }`}
        >
          {formattedTime}
        </span>
      </div>
    </div>
  );
};

export default PaymentCountdown;
