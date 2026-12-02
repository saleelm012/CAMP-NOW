import { Pencil, Trash2, Power, Package } from "lucide-react";

const getOfferStatus = (offer) => {
  const now = Date.now();

  const startDate = new Date(offer.startDate).getTime();
  const endDate = new Date(offer.endDate).getTime();

  if (endDate <= now) {
    return {
      label: "Expired",
      style: "bg-red-500/10 text-red-400",
    };
  }

  if (!offer.isActive) {
    return {
      label: "Inactive",
      style: "bg-neutral-800 text-neutral-400",
    };
  }

  if (startDate > now) {
    return {
      label: "Upcoming",
      style: "bg-blue-500/10 text-blue-400",
    };
  }

  return {
    label: "Running",
    style: "bg-green-500/10 text-green-400",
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

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-900">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="whitespace-nowrap px-5 py-4 font-medium text-neutral-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-800">
            {loading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-16 text-center text-neutral-400"
                >
                  Loading offers...
                </td>
              </tr>
            ) : offers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16">
                  <div className="flex flex-col items-center gap-3 text-neutral-500">
                    <Package size={36} />

                    <p>No offers found</p>
                  </div>
                </td>
              </tr>
            ) : (
              offers.map((offer) => {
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
                    className="transition-colors hover:bg-neutral-900/50"
                  >
                    {/* Offer Name */}

                    <td className="min-w-57.5 px-5 py-4">
                      <p className="font-medium text-white">{offer.name}</p>

                      <p className="mt-1 text-xs text-neutral-500">
                        {target?.name || "Target unavailable"}
                      </p>
                    </td>

                    {/* Offer Type */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="rounded-md bg-neutral-800 px-2.5 py-1 text-xs capitalize text-neutral-300">
                        {offer.offerType}
                      </span>
                    </td>

                    {/* Discount */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-semibold text-green-400">
                        {offer.discountPercentage}%
                      </span>
                    </td>

                    {/* Start Date */}

                    <td className="whitespace-nowrap px-5 py-4 text-neutral-400">
                      {formatDate(offer.startDate)}
                    </td>

                    {/* End Date */}

                    <td className="whitespace-nowrap px-5 py-4 text-neutral-400">
                      {formatDate(offer.endDate)}
                    </td>

                    {/* Status */}

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${status.style}`}
                      >
                        {status.label}
                      </span>
                    </td>

                    {/* Actions */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {/* Edit */}

                        <button
                          type="button"
                          title="Edit offer"
                          aria-label="Edit offer"
                          disabled={actionLoading}
                          onClick={() => onEdit(offer)}
                          className="rounded-lg bg-blue-500/10 p-2 text-blue-400 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil size={16} />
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
                            offer.isActive
                              ? "Deactivate offer"
                              : "Activate offer"
                          }
                          disabled={actionLoading || cannotActivate}
                          onClick={() => onStatusChange(offer)}
                          className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            offer.isActive
                              ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                              : "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                          }`}
                        >
                          <Power size={16} />
                        </button>

                        {/* Delete */}

                        <button
                          type="button"
                          title="Delete offer"
                          aria-label="Delete offer"
                          disabled={actionLoading}
                          onClick={() => onDelete(offer)}
                          className="rounded-lg bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OfferTable;
