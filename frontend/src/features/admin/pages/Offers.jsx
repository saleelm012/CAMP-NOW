import { useState } from "react";

import {
  Plus,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Tag,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import useOffers from "../hooks/useOffers";

import OfferTable from "../components/offers/OfferTable";
import OfferFormModal from "../components/offers/OfferFormModal";
import OfferStatusModal from "../components/offers/OfferStatusModal";
import DeleteOfferModal from "../components/offers/DeleteOfferModal";

const Offers = () => {
  const {
    offers,
    search,
    page,
    pagination,

    loading,
    error,
    actionLoading,

    handleSearchChange,
    clearSearch,
    handlePageChange,
    refreshOffers,

    createOffer,
    saveOffer,
    changeOfferStatus,
    removeOffer,
  } = useOffers();

  // Modal states

  const [showForm, setShowForm] = useState(false);

  const [selectedOffer, setSelectedOffer] = useState(null);

  const [statusTarget, setStatusTarget] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const controlsDisabled =
    actionLoading || showForm || Boolean(statusTarget) || Boolean(deleteTarget);

  // Open create offer form

  const handleAddOffer = () => {
    setSelectedOffer(null);
    setShowForm(true);
  };

  // Open edit offer form

  const handleEditOffer = (offer) => {
    setSelectedOffer(offer);
    setShowForm(true);
  };

  // Close offer form

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedOffer(null);
  };

  // Create or edit offer

  const handleFormSubmit = async (offerData) => {
    if (selectedOffer) {
      return saveOffer(selectedOffer._id, offerData);
    }

    return createOffer(offerData);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header Banner */}

      <div className="relative overflow-hidden rounded-2xl bg-neutral-900/90 border border-neutral-800/90 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-[#8B1D2C]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8B1D2C]/20 text-[#E5A8B0] border border-[#8B1D2C]/30 mb-3">
              <Tag size={14} />
              <span>Promotional Campaigns</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
              Promotional <span className="text-[#8B1D2C]">Offers</span>
            </h1>

            <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
              Create, schedule, and manage product and category-wide discounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 bg-neutral-950/70 border border-neutral-800/90 px-4 py-3 rounded-xl shadow-inner">
              <div className="w-10 h-10 rounded-lg bg-[#8B1D2C]/20 border border-[#8B1D2C]/30 flex items-center justify-center text-[#E5A8B0]">
                <Tag size={20} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Total Offers
                </p>
                <p className="text-lg font-extrabold text-white">
                  {pagination.totalOffers}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={controlsDisabled}
              onClick={handleAddOffer}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white bg-[#8B1D2C] hover:bg-[#A32335] active:scale-[0.98] shadow-lg shadow-[#8B1D2C]/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus size={18} strokeWidth={2.5} />
              <span>Add Offer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Card */}

      <div className="bg-neutral-900/90 border border-neutral-800/90 rounded-2xl shadow-sm overflow-hidden">
        {/* Search & Stats Bar */}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-neutral-800/80">
          <div className="relative flex-1 max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none"
            />

            <input
              type="text"
              aria-label="Search offers"
              placeholder="Search offers by name..."
              maxLength={150}
              value={search}
              disabled={controlsDisabled}
              onChange={(event) => handleSearchChange(event.target.value)}
              className="w-full bg-neutral-950/70 border border-neutral-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#8B1D2C] focus:ring-1 focus:ring-[#8B1D2C] transition-colors disabled:opacity-50"
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                disabled={controlsDisabled}
                onClick={clearSearch}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-semibold text-neutral-400 bg-neutral-950/60 border border-neutral-800/80 px-3 py-1.5 rounded-lg">
              {pagination.totalOffers}{" "}
              {pagination.totalOffers === 1 ? "offer" : "offers"} found
            </span>
          </div>
        </div>

        {/* Error State or Offer Table */}

        {error ? (
          <div
            role="alert"
            className="p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-400 shadow-inner">
              <AlertCircle size={24} />
            </div>

            <p className="text-sm font-medium text-red-400 max-w-md">
              {error}
            </p>

            <button
              type="button"
              disabled={loading || controlsDisabled}
              onClick={refreshOffers}
              className="inline-flex items-center gap-2 px-4 py-2 mt-2 bg-neutral-950/80 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs sm:text-sm font-semibold text-neutral-200 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={15} />
              <span>Try Again</span>
            </button>
          </div>
        ) : (
          <OfferTable
            offers={offers}
            loading={loading}
            actionLoading={controlsDisabled}
            onEdit={handleEditOffer}
            onDelete={setDeleteTarget}
            onStatusChange={setStatusTarget}
          />
        )}

        {/* Pagination */}

        {!error && !loading && pagination.totalOffers > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-neutral-800/80 bg-neutral-950/40">
            <p className="text-xs sm:text-sm text-neutral-400 font-medium">
              Showing{" "}
              <span className="font-semibold text-white">
                {(page - 1) * pagination.limit + 1}
              </span>
              –
              <span className="font-semibold text-white">
                {Math.min(page * pagination.limit, pagination.totalOffers)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {pagination.totalOffers}
              </span>{" "}
              offers
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || loading || controlsDisabled}
                onClick={() => handlePageChange(page - 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <span className="px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-400 bg-neutral-950/50 rounded-lg border border-neutral-800/60">
                Page <span className="font-semibold text-white">{page}</span> of{" "}
                <span className="font-semibold text-white">
                  {pagination.totalPages || 1}
                </span>
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  page >= pagination.totalPages || loading || controlsDisabled
                }
                onClick={() => handlePageChange(page + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-neutral-800 bg-neutral-950/70 text-neutral-300 hover:text-white hover:bg-neutral-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Offer Modal */}

      {showForm && (
        <OfferFormModal
          key={selectedOffer?._id || "new-offer"}
          offer={selectedOffer}
          onSubmit={handleFormSubmit}
          onClose={handleCloseForm}
        />
      )}

      {/* Status Confirmation Modal */}

      {statusTarget && (
        <OfferStatusModal
          offer={statusTarget}
          actionLoading={actionLoading}
          onClose={() => setStatusTarget(null)}
          onConfirm={changeOfferStatus}
        />
      )}

      {/* Delete Confirmation Modal */}

      {deleteTarget && (
        <DeleteOfferModal
          offer={deleteTarget}
          actionLoading={actionLoading}
          onClose={() => setDeleteTarget(null)}
          onConfirm={removeOffer}
        />
      )}
    </div>
  );
};

export default Offers;
