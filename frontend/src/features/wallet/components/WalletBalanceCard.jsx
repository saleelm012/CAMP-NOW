import { Wallet, RefreshCw, ShieldCheck, AlertCircle } from "lucide-react";

import { formatWalletAmount } from "../utils/walletUtils";

// Wallet Balance Card

const WalletBalanceCard = ({
  wallet,
  loading = false,
  error = "",
  onRefresh,
}) => {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] p-6 text-white shadow-xl shadow-black/15 sm:p-8">
      {/* Decorative Elements */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(122deg, #0B1324 0%, #142038 52%, #5A1221 84%, #8B1D2C 100%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#C81E3A]/25 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(125deg, rgba(0,0,0,0.45) 0px, rgba(0,0,0,0.45) 14px, transparent 14px, transparent 32px)",
        }}
      />

      <div className="relative z-10">
        {/* Card Header */}

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#E5A8B0] backdrop-blur-xs">
              <Wallet size={23} />
            </div>

            <div>
              <h2 className="text-sm font-extrabold tracking-wider text-white sm:text-base">
                CAMP NOU <span className="text-[#E5A8B0]">WALLET</span>
              </h2>

              <p className="mt-0.5 text-xs font-medium text-neutral-300">
                Your store credit
              </p>
            </div>
          </div>

          {/* Refresh Button */}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || !onRefresh}
            aria-label="Refresh wallet balance"
            title="Refresh wallet"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur-md transition-all hover:border-white/30 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin text-[#E5A8B0]" : ""}
            />
          </button>
        </div>

        {/* Wallet Balance */}

        <div className="mt-9">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-300">
            Available Balance
          </p>

          {loading ? (
            /* Loading State */

            <div
              role="status"
              aria-label="Loading wallet balance"
              className="mt-3 h-12 w-48 animate-pulse rounded-xl bg-white/15"
            />
          ) : error ? (
            /* Error State */

            <div
              role="alert"
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200 backdrop-blur-xs"
            >
              <AlertCircle size={17} className="shrink-0 text-red-300" />

              <span>{error}</span>
            </div>
          ) : (
            /* Balance Amount */

            <p className="mt-2 break-all text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
              {formatWalletAmount(wallet?.balance, wallet?.currency ?? "INR")}
            </p>
          )}
        </div>

        {/* Card Footer */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-xs text-neutral-300">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-medium text-white/90 backdrop-blur-xs">
            <ShieldCheck size={15} className="shrink-0 text-[#E5A8B0]" />

            <span>Secure store credit · Test mode</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WalletBalanceCard;
