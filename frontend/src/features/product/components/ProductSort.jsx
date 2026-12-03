import { useState, useRef, useEffect } from "react";
import { ChevronDown, ArrowUpDown, Check } from "lucide-react";

const SORT_OPTIONS = [
  {
    value: "latest",
    label: "Latest Arrivals",
  },
  {
    value: "price_asc",
    label: "Price: Low to High",
  },
  {
    value: "price_desc",
    label: "Price: High to Low",
  },
  {
    value: "name_asc",
    label: "Name: A to Z",
  },
  {
    value: "name_desc",
    label: "Name: Z to A",
  },
];

function ProductSort({ sort, onSortChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption =
    SORT_OPTIONS.find((option) => option.value === sort) || SORT_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="flex items-center gap-3">
      <label
        htmlFor="product-sort"
        className="shrink-0 text-xs font-bold uppercase tracking-wider text-gray-500"
      >
        Sort by
      </label>

      <div className="relative w-full sm:w-56">
        <button
          id="product-sort"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-[#FBFBFC] px-3.5 py-2 text-sm font-semibold text-gray-800 shadow-2xs transition-all hover:border-[#8B1D2C]/50 hover:bg-white focus:outline-none ${
            open
              ? "border-[#8B1D2C] bg-white ring-2 ring-[#8B1D2C]/15"
              : "border-gray-200"
          }`}
        >
          <span className="flex items-center gap-2 truncate">
            <ArrowUpDown size={14} className="shrink-0 text-[#8B1D2C]" />
            <span className="truncate">{selectedOption.label}</span>
          </span>

          <ChevronDown
            size={15}
            className={`shrink-0 text-gray-500 transition-transform duration-200 ${
              open ? "rotate-180 text-[#8B1D2C]" : ""
            }`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            aria-labelledby="product-sort"
            className="absolute right-0 top-full z-30 mt-2 w-full min-w-52 overflow-hidden rounded-2xl border border-gray-200/90 bg-white p-1.5 shadow-xl shadow-black/10"
          >
            {SORT_OPTIONS.map((option) => {
              const isSelected = option.value === sort;

              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onSortChange(option.value);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-[#8B1D2C]/10 font-bold text-[#8B1D2C]"
                        : "font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check size={15} className="shrink-0 text-[#8B1D2C]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ProductSort;
