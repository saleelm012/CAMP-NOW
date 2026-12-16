import { ArrowLeft, Wallet as WalletIcon } from "lucide-react";

import { useNavigate } from "react-router-dom";

import useWallet from "../hooks/useWallet";

import WalletBalanceCard from "../components/WalletBalanceCard";
import WalletTransactionFilters from "../components/WalletTransactionFilters";
import WalletTransactionList from "../components/WalletTransactionList";

// Customer Wallet Page

const Wallet = () => {
  const navigate = useNavigate();

  // Wallet Hook

  const {
    wallet,
    walletLoading,
    walletError,

    transactions,
    transactionsLoading,
    transactionsError,

    pagination,
    type,

    changePage,
    changeType,
    refreshWallet,
  } = useWallet();

  // Navigate to Profile

  const handleBackToProfile = () => {
    navigate("/profile");
  };

  return (
    <main className="min-h-screen bg-[#F5F6F8]">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* Page Header Banner */}

        <header className="relative overflow-hidden rounded-3xl border border-neutral-800/80 bg-[#0B1324] p-5 shadow-md shadow-black/10 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(108deg, #0B1324 0%, #0E1220 48%, #340C18 78%, #7E1326 100%)",
            }}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-[#C81E3A]/25 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-25"
            style={{
              backgroundImage:
                "repeating-linear-gradient(125deg, rgba(0,0,0,0.4) 0px, rgba(0,0,0,0.4) 14px, transparent 14px, transparent 32px)",
            }}
          />

          <div className="relative z-10 space-y-5">
            {/* Back to Profile */}

            <div>
              <button
                type="button"
                onClick={handleBackToProfile}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-xs transition-all hover:border-white/30 hover:bg-white/20 hover:text-white"
              >
                <ArrowLeft size={14} />
                Back to Profile
              </button>
            </div>

            {/* Title */}

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#E5A8B0] shadow-xs backdrop-blur-xs">
                <WalletIcon size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  My <span className="text-[#E5A8B0]">Wallet</span>
                </h1>

                <p className="mt-1 text-xs font-medium text-neutral-300 sm:text-sm">
                  Manage your store credit and view your transactions.
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Wallet Balance */}

        <WalletBalanceCard
          wallet={wallet}
          loading={walletLoading}
          error={walletError}
          onRefresh={refreshWallet}
        />

        {/* Transaction Filters */}

        <WalletTransactionFilters
          type={type}
          onTypeChange={changeType}
          disabled={transactionsLoading}
        />

        {/* Transaction History */}

        <WalletTransactionList
          transactions={transactions}
          loading={transactionsLoading}
          error={transactionsError}
          pagination={pagination}
          onPageChange={changePage}
          onRetry={refreshWallet}
        />
      </div>
    </main>
  );
};

export default Wallet;
