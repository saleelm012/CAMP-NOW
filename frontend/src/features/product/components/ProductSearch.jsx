import { Search, X } from "lucide-react";

function ProductSearch({ search, onSearchChange }) {
  return (
    <div className="group relative w-full">
      <Search
        size={17}
        strokeWidth={2}
        className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-white/75 transition-colors duration-200 group-focus-within:text-[#E5A8B0]"
      />

      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search jerseys, boots, kits & more..."
        aria-label="Search products"
        maxLength={150}
        className="h-9 w-full rounded-full border border-white/15 bg-white/8 pl-10 pr-9 text-xs text-white shadow-inner backdrop-blur-sm outline-none transition-all duration-200 placeholder:text-neutral-400 hover:border-white/25 hover:bg-white/12 focus:border-[#C81E3A]/80 focus:bg-black/45 focus:ring-2 focus:ring-[#C81E3A]/30 sm:h-10 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />

      {search && (
        <button
          type="button"
          onClick={() => onSearchChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-neutral-300 transition-colors duration-200 hover:bg-[#C81E3A] hover:text-white"
        >
          <X size={14} strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}

export default ProductSearch;
