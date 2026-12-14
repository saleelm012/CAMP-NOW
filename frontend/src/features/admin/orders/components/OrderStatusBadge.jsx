import {
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  DEFAULT_STATUS_STYLE,
  formatStatusLabel,
} from "../constants/orderConstants.js";

const DARK_ORDER_STATUS_STYLES = {
  pending: "border-amber-800/50 bg-amber-950/60 text-amber-400",
  confirmed: "border-sky-800/50 bg-sky-950/60 text-sky-400",
  shipped: "border-indigo-800/50 bg-indigo-950/60 text-indigo-400",
  out_for_delivery: "border-purple-800/50 bg-purple-950/60 text-purple-400",
  delivered: "border-emerald-800/50 bg-emerald-950/60 text-emerald-400",
  cancelled: "border-red-800/50 bg-red-950/60 text-red-400",
  returned: "border-orange-800/50 bg-orange-950/60 text-orange-400",
};

const DARK_PAYMENT_STATUS_STYLES = {
  pending: "border-amber-800/50 bg-amber-950/60 text-amber-400",
  paid: "border-emerald-800/50 bg-emerald-950/60 text-emerald-400",
  failed: "border-red-800/50 bg-red-950/60 text-red-400",
  cancelled: "border-red-800/50 bg-red-950/60 text-red-400",
  refund_pending: "border-orange-800/50 bg-orange-950/60 text-orange-400",
  refunded: "border-sky-800/50 bg-sky-950/60 text-sky-400",
  refund_failed: "border-red-800/50 bg-red-950/60 text-red-400",
};

const DARK_DEFAULT_STYLE =
  "border-neutral-700/60 bg-neutral-800/70 text-neutral-300";

const OrderStatusBadge = ({ status, type = "order", variant = "light" }) => {
  const styles =
    variant === "dark"
      ? type === "payment"
        ? DARK_PAYMENT_STATUS_STYLES
        : DARK_ORDER_STATUS_STYLES
      : type === "payment"
        ? PAYMENT_STATUS_STYLES
        : ORDER_STATUS_STYLES;

  const fallbackStyle =
    variant === "dark" ? DARK_DEFAULT_STYLE : DEFAULT_STATUS_STYLE;

  const statusStyle = styles[status] || fallbackStyle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {formatStatusLabel(status)}
    </span>
  );
};

export default OrderStatusBadge;