import { useLocation, useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  PackageCheck,
  AlertCircle,
} from "lucide-react";

// Format Amount From Paise To INR
const formatPrice = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount / 100);
};

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const order = location.state?.order;

  // Handle Missing Order Data
  if (!order?._id || !order?.orderId) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F5F6F8] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
            <AlertCircle size={28} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-neutral-900">
            Order Information Unavailable
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
            Order confirmation details are not available on this page. This does
            not mean your order has failed.
          </p>
          <button
            type="button"
            onClick={() => navigate("/shop", { replace: true })}
            className="mt-6 w-full cursor-pointer rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
          >
            Continue Shopping
          </button>
        </div>
      </main>
    );
  }

  // Identify Payment Method
  const isCOD = order.paymentMethod === "COD";
  const isOnlinePayment = order.paymentMethod === "RAZORPAY";
  const isWalletPayment = order.paymentMethod === "WALLET";
  const isPaid = order.paymentStatus === "paid";

  const isCODConfirmed =
    isCOD &&
    order.orderStatus === "confirmed" &&
    order.paymentStatus === "pending" &&
    order.inventoryStatus === "deducted";

  const isOnlinePaymentCompleted =
    isOnlinePayment &&
    isPaid &&
    order.orderStatus === "confirmed" &&
    order.inventoryStatus === "deducted";

  const isWalletPaymentCompleted =
    isWalletPayment &&
    isPaid &&
    order.orderStatus === "confirmed" &&
    order.inventoryStatus === "deducted";

  // Validate Successful Order State
  if (!isCODConfirmed && !isOnlinePaymentCompleted && !isWalletPaymentCompleted) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F5F6F8] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200/80 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
            <AlertCircle size={28} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-neutral-900">
            Order Confirmation Unavailable
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
            We could not confirm the order status from the available
            information. Please review your checkout or payment status.
          </p>
          <button
            type="button"
            onClick={() =>
              navigate(
                isOnlinePayment || isWalletPayment ? `/orders/${order._id}` : "/checkout",
                { replace: true },
              )
            }
            className="mt-6 w-full cursor-pointer rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] active:scale-[0.98]"
          >
            {isOnlinePayment || isWalletPayment ? "Check Order Status" : "Return to Checkout"}
          </button>
        </div>
      </main>
    );
  }

  // Payment Method Label
  const paymentMethod = isCOD
    ? "Cash on Delivery"
    : isWalletPayment
      ? "Wallet Payment"
      : "Online Payment (Test Mode)";

  return (
    <main className="min-h-[82vh] bg-[#F5F6F8] px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-xl">
        <section className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm">
          {/* Success Header Banner */}
          <div className="relative overflow-hidden bg-[#0B1324] px-6 py-9 text-center sm:px-10 sm:py-11">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(112deg, #0B1324 0%, #101526 48%, #3B0E1D 78%, #8B1D2C 100%)" }} />
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#C81E3A]/30 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25" style={{ backgroundImage: "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)" }} />
            <div className="relative z-10">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-400 shadow-lg backdrop-blur-xs">
                <CheckCircle2 size={44} strokeWidth={1.8} />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">Order Confirmed</span>
              <h1 className="mt-3.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Order Placed{" "}<span className="text-[#E5A8B0]">Successfully!</span>
              </h1>
              <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-neutral-300/90">
                {isWalletPaymentCompleted
                  ? "Thank you for shopping with CAMP NOU. Your wallet payment has been completed and your order is confirmed."
                  : isOnlinePaymentCompleted
                    ? "Thank you for shopping with CAMP NOU. Your test payment has been completed and your order is confirmed."
                    : "Thank you for shopping with CAMP NOU. Your order has been received successfully."}
              </p>
            </div>
          </div>
          {/* Order Information */}
          <div className="px-6 py-7 sm:px-10 sm:py-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F8D6DC] bg-[#FDF0F2] text-[#9E1C32]"><PackageCheck size={20} /></div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-neutral-900">Order Summary</h2>
                <p className="text-xs text-neutral-500">Review your confirmation details below.</p>
              </div>
            </div>
            <div className="divide-y divide-neutral-200/70 rounded-2xl border border-neutral-200/80 bg-[#FBFBFC] px-5">
              {/* Order ID */}
              <div className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <span className="text-sm text-neutral-500">Order ID</span>
                <span className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-bold tracking-wide text-neutral-900 sm:text-sm">{order.orderId}</span>
              </div>
              {/* Order Status */}
              <div className="flex items-center justify-between gap-3 py-3.5">
                <span className="text-sm text-neutral-500">Order Status</span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">{order.orderStatus?.replaceAll("_", " ")}</span>
              </div>
              {/* Payment Method */}
              <div className="flex items-center justify-between gap-3 py-3.5">
                <span className="text-sm text-neutral-500">Payment Method</span>
                <span className="text-sm font-semibold text-neutral-900">{paymentMethod}</span>
              </div>
              {/* Payment Status */}
              <div className="flex items-center justify-between gap-3 py-3.5">
                <span className="text-sm text-neutral-500">Payment Status</span>
                <span className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${isPaid ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-700"}`}>
                  {order.paymentStatus?.replaceAll("_", " ")}
                </span>
              </div>
              {/* Total Amount */}
              <div className="flex items-center justify-between gap-3 py-4">
                <span className="text-sm font-bold text-neutral-900">Total Amount</span>
                <span className="text-xl font-extrabold tracking-tight text-[#8B1D2C]">
                  {Number.isSafeInteger(order.pricing?.totalAmount) ? formatPrice(order.pricing.totalAmount) : "Unavailable"}
                </span>
              </div>
            </div>
            {/* COD Information */}
            {isCODConfirmed && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/90 p-4">
                <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-600" />
                <p className="text-xs leading-relaxed font-medium text-amber-900 sm:text-sm">Please keep the order amount ready. Payment will be collected when your order is delivered.</p>
              </div>
            )}
            {/* Online Payment Information */}
            {isOnlinePaymentCompleted && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-4">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-semibold text-emerald-900 sm:text-sm">Test Payment Completed Successfully</p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-emerald-800 sm:text-sm">Your simulated payment has been completed and your order is confirmed. No real money has been charged.</p>
                </div>
              </div>
            )}
            {/* Wallet Payment Information */}
            {isWalletPaymentCompleted && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 p-4">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-semibold text-emerald-900 sm:text-sm">Wallet Payment Completed Successfully</p>
                  <p className="mt-1 text-xs leading-relaxed font-medium text-emerald-800 sm:text-sm">Your order amount has been deducted from your simulated CAMP NOU Wallet balance. Your order is confirmed.</p>
                </div>
              </div>
            )}
            {/* Continue Shopping */}
            <button type="button" onClick={() => navigate("/shop", { replace: true })} className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C81E3A] to-[#8B1D2C] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#8B1D2C]/25 transition-all hover:from-[#B51933] hover:to-[#741623] hover:shadow-lg active:scale-[0.98]">
              <ShoppingBag size={18} />Continue Shopping<ArrowRight size={17} />
            </button>
            {/* Back To Home */}
            <button type="button" onClick={() => navigate("/home", { replace: true })} className="mt-3 w-full cursor-pointer rounded-xl border border-neutral-200 bg-white px-5 py-3.5 text-sm font-semibold text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900">Back to Home</button>
          </div>
        </section>
        <p className="mt-6 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400">CAMP NOU FOOTBALL STORE</p>
      </div>
    </main>
  );
};

export default OrderSuccess;