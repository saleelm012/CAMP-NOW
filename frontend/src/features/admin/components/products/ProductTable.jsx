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
      <div className="flex items-center justify-center gap-3 py-20 text-neutral-400">
        <Loader2 size={22} className="animate-spin" />

        {showDeleted ? "Loading deleted products..." : "Loading products..."}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
        <Package size={42} className="mb-4" />

        <h3 className="text-lg font-semibold text-white">
          {showDeleted ? "No deleted products found" : "No products found"}
        </h3>

        <p className="mt-2 text-sm">
          {showDeleted
            ? "Deleted products will appear here."
            : "Add a product or try another search."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-950">
      <table className="w-full min-w-250 text-left text-sm">
        <thead className="border-b border-neutral-800 bg-neutral-900 text-neutral-400">
          <tr>
            <th className="px-5 py-4">Product</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Price</th>
            <th className="px-5 py-4">Stock</th>
            <th className="px-5 py-4">Variants</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Created At</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-800">
          {products.map((product) => (
            <tr
              key={product._id}
              className="transition-colors hover:bg-neutral-900/60"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  {product.images?.[0]?.url ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      loading="lazy"
                      className="h-14 w-14 rounded-lg border border-neutral-800 object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-neutral-800 text-neutral-500">
                      <ImageOff size={20} />
                    </div>
                  )}

                  <span className="font-medium text-white">{product.name}</span>
                </div>
              </td>

              <td className="px-5 py-4 text-neutral-400">
                {product.category?.name || "Unavailable"}
              </td>

              <td className="px-5 py-4 font-medium text-white">
                ₹{product.price.toLocaleString("en-IN")}
              </td>

              <td className="px-5 py-4">
                <span
                  className={
                    product.totalStock === 0
                      ? "text-red-400"
                      : "text-neutral-300"
                  }
                >
                  {product.totalStock}
                </span>
              </td>

              <td className="px-5 py-4 text-neutral-300">
                {product.variants?.length || 0}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                    product.isDeleted
                      ? "bg-red-500/10 text-red-400"
                      : product.isPublished
                        ? "bg-green-500/10 text-green-400"
                        : "bg-neutral-800 text-neutral-400"
                  }`}
                >
                  {product.isDeleted
                    ? "Deleted"
                    : product.isPublished
                      ? "Published"
                      : "Unpublished"}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4 text-neutral-400">
                {new Date(product.createdAt).toLocaleDateString("en-IN")}
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2">
                  {showDeleted ? (
                    <button
                      type="button"
                      onClick={() => onRestore(product)}
                      disabled={actionLoading}
                      aria-label={`Restore ${product.name}`}
                      title="Restore product"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-green-400 transition hover:bg-green-500/10 disabled:opacity-50"
                    >
                      <RotateCcw size={17} />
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
                        className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product)}
                        disabled={actionLoading}
                        aria-label={`Delete ${product.name}`}
                        title="Delete product"
                        className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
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
