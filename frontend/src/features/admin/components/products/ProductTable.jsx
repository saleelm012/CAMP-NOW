import {
  Pencil,
  Trash2,
  Package,
  ImageOff,
  Loader2,
  RotateCcw,
} from "lucide-react";

const ProductTable = ({
  products = [],
  loading,
  actionLoading,
  showDeleted = false,
  onEdit,
  onDelete,
  onRestore,
}) => {
  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <Loader2 size={32} className="animate-spin text-[#8B1D2C]" />
        <p className="text-sm font-medium">
          {showDeleted ? "Loading deleted products..." : "Loading store products..."}
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-neutral-950/70 border border-neutral-800 flex items-center justify-center text-neutral-500 mb-3 shadow-inner">
          <Package size={28} />
        </div>

        <h3 className="font-bold text-base text-white">
          {showDeleted ? "No deleted products found" : "No products found"}
        </h3>

        <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-sm">
          {showDeleted
            ? "Deleted products will appear here when removed from active inventory."
            : "Add a product or adjust your search query to view items."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-250 text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-800/90 bg-neutral-950/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            <th className="px-5 py-4">Product</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Price</th>
            <th className="px-5 py-4">Stock</th>
            <th className="px-5 py-4">Variants</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Created At</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
          {products.map((product) => (
            <tr
              key={product._id}
              className="hover:bg-neutral-800/30 transition-colors duration-150"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3.5">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-xl border border-neutral-800 object-cover bg-neutral-950 shadow-xs"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-500">
                      <ImageOff size={18} />
                    </div>
                  )}

                  <span className="font-semibold text-white tracking-tight">
                    {product.name}
                  </span>
                </div>
              </td>

              <td className="px-5 py-4 whitespace-nowrap">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-neutral-950/70 border border-neutral-800/80 text-xs font-medium text-neutral-300">
                  {product.category?.name || "Unavailable"}
                </span>
              </td>

              <td className="px-5 py-4 whitespace-nowrap font-bold text-white">
                ₹{product.price.toLocaleString("en-IN")}
              </td>

              <td className="px-5 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    product.totalStock === 0
                      ? "text-red-400"
                      : "text-neutral-200"
                  }`}
                >
                  {product.totalStock}
                  <span className="text-xs font-normal text-neutral-500">units</span>
                </span>
              </td>

              <td className="px-5 py-4 whitespace-nowrap text-neutral-300 font-medium">
                {product.variants?.length || 0}
              </td>

              <td className="px-5 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    product.isDeleted
                      ? "bg-red-950/60 text-red-400 border-red-800/50"
                      : product.isPublished
                        ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/50"
                        : "bg-neutral-800/70 text-neutral-400 border-neutral-700/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      product.isDeleted
                        ? "bg-red-400"
                        : product.isPublished
                          ? "bg-emerald-400"
                          : "bg-neutral-500"
                    }`}
                  />
                  {product.isDeleted
                    ? "Deleted"
                    : product.isPublished
                      ? "Published"
                      : "Unpublished"}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-neutral-400 text-xs sm:text-sm">
                {new Date(product.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </td>

              <td className="px-5 py-4 whitespace-nowrap text-right">
                <div className="flex items-center justify-end gap-2">
                  {showDeleted ? (
                    <button
                      type="button"
                      onClick={() => onRestore(product)}
                      disabled={actionLoading}
                      aria-label={`Restore ${product.name}`}
                      title="Restore product"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-800/40 bg-emerald-950/30 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition-colors hover:bg-emerald-900/50 hover:text-emerald-300 disabled:opacity-40 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        disabled={actionLoading}
                        aria-label={`Edit ${product.name}`}
                        title="Edit product"
                        className="p-2 rounded-lg border border-neutral-800 bg-neutral-950/60 text-neutral-300 hover:text-white hover:bg-neutral-800 hover:border-neutral-700 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        disabled={actionLoading}
                        aria-label={`Delete ${product.name}`}
                        title="Delete product"
                        className="p-2 rounded-lg border border-red-900/40 bg-red-950/30 text-red-400 hover:bg-red-900/50 hover:text-red-300 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
