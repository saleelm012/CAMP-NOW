import { Search, X } from "lucide-react";

function ProductSearch({ search, onSearchChange }) {
  return (
    <div className="relative w-full">
      <Search
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
      />

      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search jerseys, boots, kits & more..."
        aria-label="Search products"
        maxLength={150}
        className="w-full rounded-xl border border-white/25 bg-white/95 py-2.5 pl-11 pr-10 text-sm text-gray-900 shadow-lg shadow-black/20 outline-none transition-all placeholder:text-gray-400 focus:border-[#C81E3A] focus:bg-white focus:ring-2 focus:ring-[#C81E3A]/35 [&::-webkit-search-cancel-button]:hidden"
      />

      {search && (
        <button
          type="button"
          onClick={() => onSearchChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-200/80 hover:text-gray-800"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default ProductSearch;
