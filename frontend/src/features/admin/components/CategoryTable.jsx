import { useState } from "react";
import { Pencil, Trash2, Layers, Loader2 } from "lucide-react";

// Category image thumbnail
const CategoryThumbnail = ({ image }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="w-9 h-9 shrink-0 overflow-hidden rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-xs font-bold text-[#E5A8B0]">
      {image && !imageFailed ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <Layers size={16} />
      )}
    </div>
  );
};

const CategoryTable = ({
  categories,
  loading,
  actionLoading,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return (
      <div className="p-16 flex flex-col items-center justify-center gap-3 text-neutral-400">
        <Loader2 size={32} className="animate-spin text-[#8B1D2C]" />
        <p className="text-sm font-medium">Loading catalog categories...</p>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-neutral-950/70 border border-neutral-800 flex items-center justify-center text-neutral-500 mb-3 shadow-inner">
          <Layers size={28} />
        </div>

        <h3 className="font-bold text-base text-white">No categories found</h3>

        <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-sm">
          No categories available to display. Try creating a new category or
          adjusting your search.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-800/90 bg-neutral-950/60 text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            <th className="px-6 py-4">Category Name</th>
            <th className="px-6 py-4">Description</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Created Date</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
          {categories.map((category) => (
            <tr
              key={category._id}
              className="hover:bg-neutral-800/30 transition-colors duration-150"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-3">
                  <CategoryThumbnail
                    key={category.image?.url || "no-image"}
                    image={category.image?.url}
                  />

                  <span className="font-semibold text-white tracking-tight">
                    {category.name}
                  </span>
                </div>
              </td>

              <td className="px-6 py-4 text-neutral-400 max-w-xs wrap-break-word">
                {category.description || "—"}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    category.isActive
                      ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/50"
                      : "bg-neutral-800/70 text-neutral-400 border-neutral-700/60"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      category.isActive ? "bg-emerald-400" : "bg-neutral-500"
                    }`}
                  />

                  {category.isActive ? "Active" : "Inactive"}
                </span>
              </td>

              <td className="px-6 py-4 text-neutral-400 whitespace-nowrap text-xs sm:text-sm">
                {new Date(category.createdAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-right">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    disabled={actionLoading}
                    title="Edit category"
                    aria-label={`Edit ${category.name}`}
                    className="p-2 rounded-lg border border-neutral-800 bg-neutral-950/60 text-neutral-300 hover:text-white hover:bg-neutral-800 hover:border-neutral-700 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(category)}
                    disabled={actionLoading}
                    title="Delete category"
                    aria-label={`Delete ${category.name}`}
                    className="p-2 rounded-lg border border-red-900/40 bg-red-950/30 text-red-400 hover:bg-red-900/50 hover:text-red-300 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CategoryTable;
