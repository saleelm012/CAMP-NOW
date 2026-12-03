import { SlidersHorizontal, Layers, IndianRupee } from "lucide-react";

const PRICE_RANGES = [
    {
        id: "all",
        label: "All Prices",
        minPrice: null,
        maxPrice: null
    },
    {
        id: "under-1000",
        label: "Under ₹1,000",
        minPrice: null,
        maxPrice: 999.99
    },
    {
        id: "1000-2000",
        label: "₹1,000 – ₹2,000",
        minPrice: 1000,
        maxPrice: 1999.99
    },
    {
        id: "2000-3000",
        label: "₹2,000 – ₹3,000",
        minPrice: 2000,
        maxPrice: 2999.99
    },
    {
        id: "3000-5000",
        label: "₹3,000 – ₹5,000",
        minPrice: 3000,
        maxPrice: 4999.99
    },
    {
        id: "above-5000",
        label: "₹5,000 & Above",
        minPrice: 5000,
        maxPrice: null
    }
];


function ProductFilters({
    categories = [],
    selectedCategory,
    selectedPriceRange,
    onCategoryChange,
    onPriceRangeChange,
    onClearFilters
}) {

    return (

        <aside className="w-full overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs">

            {/* Filter Header */}

            <div
                className="relative flex items-center justify-between px-4 py-3.5 sm:px-5"
                style={{
                    background:
                        "linear-gradient(105deg, #0B1324 0%, #1F0B15 65%, #7E1326 100%)",
                }}
            >

                <div className="flex items-center gap-2 text-white">
                    <SlidersHorizontal size={15} className="text-[#F4B4BF]" />
                    <h2 className="text-xs font-extrabold uppercase tracking-widest">
                        Filters
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={onClearFilters}
                    className="cursor-pointer rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white/90 transition-colors hover:border-[#C81E3A] hover:bg-[#C81E3A] hover:text-white"
                >
                    Clear All
                </button>

            </div>


            <div className="space-y-5 p-4 sm:p-5">

                {/* Category Filter */}

                <fieldset>

                    <legend className="sr-only">Categories</legend>

                    <div className="mb-3 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#8B1D2C]/10 text-[#8B1D2C]">
                            <Layers size={13} />
                        </span>
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
                            Categories
                        </h3>
                    </div>

                    <div className="space-y-1.5">

                        <label
                            className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
                                !selectedCategory
                                    ? "border-[#8B1D2C]/25 bg-linear-to-r from-[#8B1D2C]/10 to-[#8B1D2C]/4 font-semibold text-[#8B1D2C] shadow-2xs"
                                    : "border-transparent text-gray-700 hover:border-gray-200/80 hover:bg-gray-50"
                            }`}
                        >

                            <input
                                type="radio"
                                name="product-category"
                                checked={!selectedCategory}
                                onChange={() => onCategoryChange("")}
                                className="peer sr-only"
                            />

                            <span
                                aria-hidden="true"
                                className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#8B1D2C]/30 ${
                                    !selectedCategory
                                        ? "border-[#8B1D2C] bg-[#8B1D2C]"
                                        : "border-gray-300 bg-white group-hover:border-[#8B1D2C]/60"
                                }`}
                            >
                                {!selectedCategory && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                )}
                            </span>

                            <span className="text-sm">
                                All Products
                            </span>

                        </label>

                        {categories.map(category => {
                            const isSelected = selectedCategory === category._id;
                            const count = category.productCount ?? 0;

                            return (
                                <label
                                    key={category._id}
                                    className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
                                        isSelected
                                            ? "border-[#8B1D2C]/25 bg-linear-to-r from-[#8B1D2C]/10 to-[#8B1D2C]/4 font-semibold text-[#8B1D2C] shadow-2xs"
                                            : "border-transparent text-gray-700 hover:border-gray-200/80 hover:bg-gray-50"
                                    }`}
                                >

                                    <input
                                        type="radio"
                                        name="product-category"
                                        checked={isSelected}
                                        onChange={() =>
                                            onCategoryChange(category._id)
                                        }
                                        className="peer sr-only"
                                    />

                                    <span
                                        aria-hidden="true"
                                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#8B1D2C]/30 ${
                                            isSelected
                                                ? "border-[#8B1D2C] bg-[#8B1D2C]"
                                                : "border-gray-300 bg-white group-hover:border-[#8B1D2C]/60"
                                        }`}
                                    >
                                        {isSelected && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                        )}
                                    </span>

                                    <span className="flex-1 truncate text-sm capitalize">
                                        {category.name}
                                    </span>

                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${
                                            isSelected
                                                ? "bg-[#8B1D2C] text-white"
                                                : count > 0
                                                    ? "bg-[#0B1324]/8 text-[#0B1324]"
                                                    : "bg-gray-100 text-gray-400"
                                        }`}
                                    >
                                        {count}
                                    </span>

                                </label>
                            );
                        })}

                    </div>

                </fieldset>


                {/* Price Range Filter */}

                <fieldset className="border-t border-gray-100 pt-5">

                    <legend className="sr-only">Price Range</legend>

                    <div className="mb-3 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#8B1D2C]/10 text-[#8B1D2C]">
                            <IndianRupee size={13} />
                        </span>
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
                            Price Range
                        </h3>
                    </div>

                    <div className="space-y-1.5">

                        {PRICE_RANGES.map(range => {
                            const isSelected = selectedPriceRange === range.id;

                            return (
                                <label
                                    key={range.id}
                                    className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-all ${
                                        isSelected
                                            ? "border-[#8B1D2C]/25 bg-linear-to-r from-[#8B1D2C]/10 to-[#8B1D2C]/4 font-semibold text-[#8B1D2C] shadow-2xs"
                                            : "border-transparent text-gray-700 hover:border-gray-200/80 hover:bg-gray-50"
                                    }`}
                                >

                                    <input
                                        type="radio"
                                        name="product-price-range"
                                        checked={isSelected}
                                        onChange={() => onPriceRangeChange(range)}
                                        className="peer sr-only"
                                    />

                                    <span
                                        aria-hidden="true"
                                        className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#8B1D2C]/30 ${
                                            isSelected
                                                ? "border-[#8B1D2C] bg-[#8B1D2C]"
                                                : "border-gray-300 bg-white group-hover:border-[#8B1D2C]/60"
                                        }`}
                                    >
                                        {isSelected && (
                                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                        )}
                                    </span>

                                    <span className="text-sm">
                                        {range.label}
                                    </span>

                                </label>
                            );
                        })}

                    </div>

                </fieldset>

            </div>

        </aside>

    );
}

export default ProductFilters;
