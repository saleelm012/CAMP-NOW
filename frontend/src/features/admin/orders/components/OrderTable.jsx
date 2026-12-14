import { Eye, PackageOpen } from "lucide-react";

import OrderStatusBadge from "./OrderStatusBadge.jsx";

import { PAYMENT_METHOD } from "../constants/orderConstants.js";

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const OrderTable = ({ orders = [], onViewOrder, formatOrderAmount }) => {
  if (!orders.length) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-neutral-800/90 bg-neutral-900/90 p-10 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-950/70 text-neutral-500 shadow-inner">
          <PackageOpen size={28} />
        </div>

        <h3 className="text-base font-bold text-white">No orders found</h3>

        <p className="mt-1 max-w-sm text-xs text-neutral-400 sm:text-sm">
          Try changing your search or filter options.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/90 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-800/90 bg-neutral-950/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              {[
                "Order ID",
                "Customer",
                "Date",
                "Amount",
                "Payment Method",
                "Payment Status",
                "Order Status",
                "Action",
              ].map((heading) => (
                <th key={heading} scope="col" className="px-5 py-4">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
            {orders.map((order) => (
              <tr
                key={order._id}
                className="transition-colors duration-150 hover:bg-neutral-800/30"
              >
                {/* Order ID */}

                <td className="px-5 py-4 font-bold tracking-tight text-white">
                  {order.orderId}
                </td>

                {/* Customer */}

                <td className="px-5 py-4">
                  <div className="font-semibold text-white">
                    {order.customer?.name || "Unknown"}
                  </div>

                  <div className="mt-0.5 text-xs text-neutral-400">
                    {order.customer?.email || "—"}
                  </div>
                </td>

                {/* Order Date */}

                <td className="px-5 py-4 text-neutral-400">
                  {formatDate(order.createdAt)}
                </td>

                {/* Amount */}

                <td className="px-5 py-4 font-bold text-white">
                  {formatOrderAmount ? formatOrderAmount(order.pricing) : "—"}
                </td>

                {/* Payment Method */}

                <td className="px-5 py-4 text-neutral-300">
                  {order.paymentMethod === PAYMENT_METHOD.COD
                    ? "Cash on Delivery"
                    : order.paymentMethod === PAYMENT_METHOD.RAZORPAY
                      ? "Online Payment"
                      : "Unknown"}
                </td>

                {/* Payment Status */}

                <td className="px-5 py-4">
                  <OrderStatusBadge
                    status={order.paymentStatus}
                    type="payment"
                    variant="dark"
                  />
                </td>

                {/* Order Status */}

                <td className="px-5 py-4">
                  <OrderStatusBadge
                    status={order.orderStatus}
                    variant="dark"
                  />
                </td>

                {/* Action */}

                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onViewOrder(order._id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-700/80 bg-neutral-950/70 px-3.5 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:border-[#8B1D2C]/60 hover:bg-[#8B1D2C]/20 hover:text-white"
                  >
                    <Eye size={14} className="text-[#E5A8B0]" />
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderTable;
