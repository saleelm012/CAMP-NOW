import { useId } from "react";

import { CreditCard, Wallet } from "lucide-react";

const REFUND_METHOD = Object.freeze({
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
});

const RefundMethodSelector = ({
  value = REFUND_METHOD.ORIGINAL_PAYMENT,
  onChange,
  canSelectWalletRefund = false,
  disabled = false,
}) => {
  const groupId = useId();

  const refundMethods = [
    {
      value: REFUND_METHOD.ORIGINAL_PAYMENT,
      label: "Original Payment Method",
      description: "Refund through the original payment method",
      icon: CreditCard,
    },

    ...(canSelectWalletRefund
      ? [
          {
            value: REFUND_METHOD.WALLET,
            label: "Store Wallet",
            description: "Receive simulated store credit for future purchases",
            icon: Wallet,
          },
        ]
      : []),
  ];

  return (
    <fieldset disabled={disabled} className="space-y-3">
      <legend className="mb-3 text-sm font-semibold text-gray-900">
        Select Refund Method
      </legend>

      {refundMethods.map((method) => {
        const Icon = method.icon;

        const isSelected = value === method.value;

        return (
          <label
            key={method.value}
            className={`flex items-center gap-3 rounded-xl border p-4 transition-colors ${
              disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
            } ${
              isSelected
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-400"
            }`}
          >
            <input
              type="radio"
              name={`refund-method-${groupId}`}
              value={method.value}
              checked={isSelected}
              onChange={() => onChange?.(method.value)}
              disabled={disabled}
              className="h-4 w-4 accent-blue-600"
            />

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
              <Icon size={20} className="text-gray-700" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900">
                {method.label}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {method.description}
              </p>
            </div>
          </label>
        );
      })}
    </fieldset>
  );
};

export default RefundMethodSelector;
