import { useSearchParams } from "react-router-dom";

const DEFAULT_PRICE_RANGE = {
  id: "all",
  minPrice: null,
  maxPrice: null,
};

const useShopFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";

  const selectedCategory = searchParams.get("category") || "";

  const sort = searchParams.get("sort") || "latest";

  const priceRange = {
    id: searchParams.get("priceRange") || "all",

    minPrice: searchParams.has("minPrice")
      ? Number(searchParams.get("minPrice"))
      : null,

    maxPrice: searchParams.has("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : null,
  };

  const updateParams = (updates) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);

        Object.entries(updates).forEach(([key, value]) => {
          if (value === null || value === "") {
            params.delete(key);
          } else {
            params.set(key, String(value));
          }
        });

        return params;
      },
      { replace: true }
    );
  };

  const setSearch = (value) => {
    updateParams({ search: value });
  };

  const setSort = (value) => {
    updateParams({
      sort: value === "latest" ? null : value,
    });
  };

  const handleCategoryChange = (categoryId) => {
    updateParams({ category: categoryId });
  };

  const handlePriceRangeChange = (range) => {
    updateParams({
      priceRange: range.id === "all" ? null : range.id,
      minPrice: range.minPrice,
      maxPrice: range.maxPrice,
    });
  };

  const handleClearFilters = () => {
    updateParams({
      category: null,
      priceRange: null,
      minPrice: DEFAULT_PRICE_RANGE.minPrice,
      maxPrice: DEFAULT_PRICE_RANGE.maxPrice,
    });
  };

  const handleResetAll = () => {
    updateParams({
      search: null,
      category: null,
      sort: null,
      priceRange: null,
      minPrice: null,
      maxPrice: null,
    });
  };

  return {
    search,
    selectedCategory,
    sort,
    priceRange,
    setSearch,
    setSort,
    handleCategoryChange,
    handlePriceRangeChange,
    handleClearFilters,
    handleResetAll,
  };
};

export default useShopFilters;