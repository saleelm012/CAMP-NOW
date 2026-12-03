import { Pencil, Trash2, Power, Tag, Loader2 } from "lucide-react";

const getOfferStatus = (offer) => {
  const now = Date.now();

  const startDate = new Date(offer.startDate).getTime();
  const endDate = new Date(offer.endDate).getTime();

  if (endDate <= now) {
    return {
      label: "Expired",
      style: "bg-red-950/60 text-red-400 border-red-800/50",
      dot: "bg-red-400",
    };
  }

  if (!offer.isActive) {
    return {
      label: "Inactive",
      style: "bg-neutral-800/70 text-neutral-400 border-neutral-700/60",
      dot: "bg-neutral-500",
    };
  }

  if (startDate > now) {
    return {
      label: "Upcoming",
      style: "bg-sky-950/60 text-sky-400 border-sky-800/50",
      dot: "bg-sky-400",
    };
  }

  return {
    label: "Running",
    style: "bg-emerald-950/60 text-emerald-400 border-emerald-800/50",
    dot: "bg-emerald-400",
  };
};

const formatDate = (date) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const OfferTable = ({
  offers,
  loading,
  actionLoading,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const headers = [
    "Offer Name",
    "Type",
    "Discount",
    "Start Date",
    "End Date",
    "Status",
    "Actions",
  ];

  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <Loader2 size={32} className="animate-spin text-[#8B1D2C]" />
        <p className="text-sm font-medium">Loading promotional offers...</p>
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-neutral-950/70 border border-neutral-800 flex items-center justify-center text-neutral-500 mb-3 shadow-inner">
          <Tag size={28} />
        </div>

        <h3 className="font-bold text-base text-white">No offers found</h3>

        <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-sm">
          No promotional offers available to display. Create a new offer to boost store sales.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-800/90 bg-neutral-950/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                className={`whitespace-nowrap px-5 py-4 ${
                  header === "Actions" ? "text-right" : ""
                }`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
          {offers.map((offer) => {
            const status = getOfferStatus(offer);

            const target =
              offer.offerType === "product"
                ? offer.productId
                : offer.categoryId;

            const isExpired =
              new Date(offer.endDate).getTime() <= Date.now();

            const cannotActivate =
              !offer.isActive &&
              (isExpired ||
                !target ||
                target.isDeleted ||
                (offer.offerType === "category" && !target.isActive));

            return (
              <tr
                key={offer._id}
                className="hover:bg-neutral-800/30 transition-colors duration-150"
              >
                {/* Offer Name */}

                <td className="min-w-57.5 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-[#E5A8B0]">
                      <Tag size={15} />
                    </div>
                    <div>
                      <p className="font-semibold text-white tracking-tight">
                        {offer.name}
                      </p>

                      <p className="mt-0.5 text-xs text-neutral-400">
                        {target?.name || "Target unavailable"}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Offer Type */}

                <td className="whitespace-nowrap px-5 py-4">
                  <span className="inline-flex items-center rounded-lg border border-neutral-800/80 bg-neutral-950/70 px-2.5 py-1 text-xs font-medium capitalize text-neutral-300">
                    {offer.offerType}
                  </span>
                </td>

                {/* Discount */}

                <td className="whitespace-nowrap px-5 py-4">
                  <span className="inline-flex items-center rounded-lg border border-emerald-800/50 bg-emerald-950/50 px-2.5 py-1 text-xs font-bold text-emerald-400">
                    {offer.discountPercentage}% OFF
                  </span>
                </td>

                {/* Start Date */}

                <td className="whitespace-nowrap px-5 py-4 text-neutral-400 text-xs sm:text-sm">
                  {formatDate(offer.startDate)}
                </td>

                {/* End Date */}

                <td className="whitespace-nowrap px-5 py-4 text-neutral-400 text-xs sm:text-sm">
                  {formatDate(offer.endDate)}
                </td>

                {/* Status */}

                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${status.style}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                    {status.label}
                  </span>
                </td>

                {/* Actions */}

                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    {/* Edit */}

                    <button
                      type="button"
                      title="Edit offer"
                      aria-label="Edit offer"
                      disabled={actionLoading}
                      onClick={() => onEdit(offer)}
                      className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-2 text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white hover:border-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Pencil size={15} />
                    </button>

                    {/* Activate / Deactivate */}

                    <button
                      type="button"
                      title={
                        cannotActivate
                          ? "Offer cannot be activated"
                          : offer.isActive
                            ? "Deactivate offer"
                            : "Activate offer"
                      }
                      aria-label={
                        offer.isActive ? "Deactivate offer" : "Activate offer"
                      }
                      disabled={actionLoading || cannotActivate}
                      onClick={() => onStatusChange(offer)}
                      className={`rounded-lg border p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer ${
                        offer.isActive
                          ? "border-amber-900/40 bg-amber-950/30 text-amber-400 hover:bg-amber-900/50 hover:text-amber-300"
                          : "border-emerald-900/40 bg-emerald-950/30 text-emerald-400 hover:bg-emerald-900/50 hover:text-emerald-300"
                      }`}
                    >
                      <Power size={15} />
                    </button>

                    {/* Delete */}

                    <button
                      type="button"
                      title="Delete offer"
                      aria-label="Delete offer"
                      disabled={actionLoading}
                      onClick={() => onDelete(offer)}
                      className="rounded-lg border border-red-900/40 bg-red-950/30 p-2 text-red-400 transition-colors hover:bg-red-900/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default OfferTable;
