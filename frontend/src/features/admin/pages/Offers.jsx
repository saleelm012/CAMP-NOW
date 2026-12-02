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
    <div className="space-y-6">
      {/* Page Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#8B1D2C]/15 p-3 text-[#D65A6B]">
            <Tag size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-white">Offers</h1>

            <p className="mt-1 text-sm text-neutral-500">
              Manage product and category discounts
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={controlsDisabled}
          onClick={handleAddOffer}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#8B1D2C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#A52537] disabled:opacity-50"
        >
          <Plus size={18} />
          Add Offer
        </button>
      </div>

      {/* Search Section */}

      <div className="flex flex-col gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
          />

          <input
            type="text"
            aria-label="Search offers"
            placeholder="Search offers..."
            maxLength={150}
            value={search}
            disabled={controlsDisabled}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="w-full rounded-lg border border-neutral-800 bg-neutral-900 py-3 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-[#8B1D2C] disabled:opacity-50"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              disabled={controlsDisabled}
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white disabled:opacity-50"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <p className="text-sm text-neutral-500">
          Total Offers:{" "}
          <span className="font-semibold text-white">
            {pagination.totalOffers}
          </span>
        </p>
      </div>

      {/* Error State */}

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3 text-sm text-red-400">
            <AlertCircle size={20} className="shrink-0" />

            {error}
          </div>

          <button
            type="button"
            disabled={loading || controlsDisabled}
            onClick={refreshOffers}
            className="flex items-center justify-center gap-2 rounded-lg bg-neutral-800 px-4 py-2 text-sm text-white hover:bg-neutral-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Offer Table */}

      {!error && (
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
        <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4 sm:flex-row">
          <p className="text-sm text-neutral-500">
            Showing{" "}
            <span className="font-medium text-neutral-300">
              {(page - 1) * pagination.limit + 1}

              {" – "}

              {Math.min(page * pagination.limit, pagination.totalOffers)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-neutral-300">
              {pagination.totalOffers}
            </span>{" "}
            offers
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1 || loading || controlsDisabled}
              onClick={() => handlePageChange(page - 1)}
              className="rounded-lg border border-neutral-800 p-2 text-neutral-300 transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-neutral-400">
              Page <span className="font-medium text-white">{page}</span> of{" "}
              {pagination.totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={
                page >= pagination.totalPages || loading || controlsDisabled
              }
              onClick={() => handlePageChange(page + 1)}
              className="rounded-lg border border-neutral-800 p-2 text-neutral-300 transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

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
