import {
  Package,
  UserRound,
  MapPin,
  CreditCard,
  History,
  ImageOff,
} from "lucide-react";

import OrderStatusBadge from "./OrderStatusBadge.jsx";

import {
  formatCurrency,
  formatDateTime,
} from "../utils/orderFormatters.js";

import {
  PAYMENT_METHOD,
  formatStatusLabel,
} from "../constants/orderConstants.js";

const Section = ({ title, icon: Icon, children }) => {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/90 shadow-sm">
      <div className="flex items-center gap-3 border-b border-neutral-800/80 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8B1D2C]/30 bg-[#8B1D2C]/20 text-[#E5A8B0]">
          <Icon size={18} />
        </div>

        <h2 className="text-sm font-bold tracking-tight text-white sm:text-base">
          {title}
        </h2>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
};

const InformationRow = ({ label, value }) => {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 text-sm">
      <span className="text-neutral-400">{label}</span>

      <span className="break-all font-semibold text-neutral-100">
        {value ?? "—"}
      </span>
    </div>
  );
};

const OrderDetailsContent = ({ order }) => {
  const {
    customer,
    deliveryAddress,
    items = [],
    pricing,
    statusHistory = [],
    paymentMethod,
    paymentStatus,
    inventoryStatus,
    cancellation,
    returnRequest,
  } = order;

  const currency = pricing?.currency || "INR";

  const formatAmount = (amount) =>
    formatCurrency(amount, currency);

  const sortedHistory = [...statusHistory].sort(
  (a, b) =>
    new Date(a.changedAt) - new Date(b.changedAt),
);

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">

      {/* Left Column */}

      <div className="min-w-0 space-y-6 xl:col-span-2">

        {/* Order Items */}

        <Section title="Order Items" icon={Package}>
          <div className="divide-y divide-neutral-800/70">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-start gap-4 py-5 first:pt-0 last:pb-0"
              >
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950/70 p-1">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ImageOff
                      size={24}
                      className="text-neutral-500"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-white">
                    {item.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-neutral-300">
                    <span className="rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1 capitalize">
                      Color: {item.color}
                    </span>

                    <span className="rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1">
                      Size: {item.size}
                    </span>

                    <span className="rounded-lg border border-neutral-800 bg-neutral-950/70 px-2.5 py-1">
                      Qty: {item.quantity}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-neutral-100">
                      {formatAmount(item.finalPrice)}
                    </span>

                    {item.originalPrice > item.finalPrice && (
                      <span className="text-neutral-500 line-through">
                        {formatAmount(item.originalPrice)}
                      </span>
                    )}

                    <span className="text-xs text-neutral-400">
                      per item
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-neutral-400">
                    Item Total
                  </p>

                  <p className="mt-1 font-bold text-white">
                    {formatAmount(item.itemTotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Order Timeline */}

        <Section title="Order Timeline" icon={History}>
          {sortedHistory.length === 0 ? (
            <p className="text-sm text-neutral-400">
              No status history available.
            </p>
          ) : (
            <div className="space-y-0">
              {sortedHistory.map((entry, index) => (
                <div
                  key={entry._id || index}
                  className="relative flex gap-4 pb-6 last:pb-0"
                >
                  {index !== sortedHistory.length - 1 && (
                    <div className="absolute left-[7px] top-4 h-full w-px bg-neutral-800" />
                  )}

                  <div className="relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full border-4 border-neutral-800 bg-[#8B1D2C]" />

                  <div className="min-w-0 flex-1">
                    <OrderStatusBadge status={entry.status} variant="dark" />

                    <p className="mt-2 text-xs text-neutral-400">
                      {formatDateTime(entry.changedAt)}
                    </p>

                    {entry.note && (
                      <p className="mt-2 break-words text-sm text-neutral-300">
                        {entry.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Cancellation Information */}

        {cancellation?.cancelledAt && (
          <Section title="Cancellation Details" icon={Package}>
            <div className="space-y-3">
              <InformationRow
                label="Cancelled At"
                value={formatDateTime(
                  cancellation.cancelledAt,
                )}
              />

              <InformationRow
                label="Reason"
                value={cancellation.reason || "—"}
              />
            </div>
          </Section>
        )}

        {/* Return Information */}

        {returnRequest?.status &&
          returnRequest.status !== "none" && (
            <Section title="Return Details" icon={Package}>
              <div className="space-y-3">
                <InformationRow
                  label="Return Status"
                  value={formatStatusLabel(
                    returnRequest.status,
                  )}
                />

                <InformationRow
                  label="Requested At"
                  value={formatDateTime(
                    returnRequest.requestedAt,
                  )}
                />

                <InformationRow
                  label="Reason"
                  value={returnRequest.reason || "—"}
                />

                {returnRequest.adminNote && (
                  <InformationRow
                    label="Admin Note"
                    value={returnRequest.adminNote}
                  />
                )}
              </div>
            </Section>
          )}
      </div>

      {/* Right Column */}

      <div className="min-w-0 space-y-6">

        {/* Customer Information */}

        <Section title="Customer Information" icon={UserRound}>
          <div className="space-y-3">
            <InformationRow
              label="Name"
              value={customer?.name}
            />

            <InformationRow
              label="Email"
              value={customer?.email}
            />

            <InformationRow
              label="Phone"
              value={customer?.phone}
            />
          </div>
        </Section>

        {/* Delivery Address */}

        <Section title="Delivery Address" icon={MapPin}>
          {deliveryAddress ? (
            <div className="space-y-2 text-sm text-neutral-300">
              <span className="inline-flex rounded-lg border border-[#8B1D2C]/30 bg-[#8B1D2C]/15 px-2.5 py-1 text-xs font-bold text-[#E5A8B0]">
                {deliveryAddress.addressType}
              </span>

              <p className="pt-1 font-bold text-white">
                {deliveryAddress.fullName}
              </p>

              <p>{deliveryAddress.addressLine1}</p>

              {deliveryAddress.addressLine2 && (
                <p>{deliveryAddress.addressLine2}</p>
              )}

              {deliveryAddress.landmark && (
                <p className="text-neutral-400">
                  Landmark: {deliveryAddress.landmark}
                </p>
              )}

              <p>
                {deliveryAddress.city},{" "}
                {deliveryAddress.state} -{" "}
                {deliveryAddress.pincode}
              </p>

              <p>{deliveryAddress.country}</p>

              <p className="mt-2 border-t border-neutral-800/80 pt-3 font-semibold text-neutral-200">
                Phone: {deliveryAddress.phone}
              </p>
            </div>
          ) : (
            <p className="text-sm text-neutral-400">
              Delivery address unavailable.
            </p>
          )}
        </Section>

        {/* Payment Information */}

        <Section title="Payment Information" icon={CreditCard}>
          <div className="space-y-4">
            <InformationRow
              label="Payment Method"
              value={
                paymentMethod === PAYMENT_METHOD.COD
                  ? "Cash on Delivery"
                  : paymentMethod === PAYMENT_METHOD.RAZORPAY
                    ? "Online Payment"
                    : "Unknown"
              }
            />

            <InformationRow
              label="Payment Status"
              value={
                <OrderStatusBadge
                  status={paymentStatus}
                  type="payment"
                  variant="dark"
                />
              }
            />

            <InformationRow
              label="Inventory Status"
              value={formatStatusLabel(inventoryStatus)}
            />
          </div>
        </Section>

        {/* Pricing Summary */}

        <Section title="Order Summary" icon={CreditCard}>
          <div className="space-y-4">
            <InformationRow
              label="Subtotal"
              value={formatAmount(pricing?.subtotal)}
            />

            <InformationRow
              label="Discount"
              value={
                <span className="text-emerald-400">
                  -{formatAmount(pricing?.discount)}
                </span>
              }
            />

            <InformationRow
              label="Shipping"
              value={formatAmount(pricing?.shippingCharge)}
            />

            <InformationRow
              label="Tax"
              value={formatAmount(pricing?.tax)}
            />

            <div className="flex items-center justify-between border-t border-neutral-800 pt-4">
              <span className="font-bold text-neutral-200">
                Total Amount
              </span>

              <span className="text-xl font-extrabold text-[#E5A8B0]">
                {formatAmount(pricing?.totalAmount)}
              </span>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default OrderDetailsContent;