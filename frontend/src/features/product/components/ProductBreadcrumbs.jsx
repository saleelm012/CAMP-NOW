import { useNavigate } from "react-router-dom";
import { Home, ChevronRight } from "lucide-react";

function ProductBreadcrumbs({ product }) {
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 rounded-xl border border-gray-200/80 bg-white px-4 py-2.5 shadow-2xs"
    >
      <ol className="flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm">
        {/* Home */}

        <li>
          <button
            type="button"
            onClick={() => navigate("/home")}
            className="flex cursor-pointer items-center gap-1.5 text-gray-500 transition hover:text-[#8B1D2C]"
          >
            <Home size={15} />
            Home
          </button>
        </li>

        {/* Shop */}

        <li className="flex items-center gap-2">
          <ChevronRight
            size={14}
            className="text-gray-400"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="cursor-pointer text-gray-500 transition hover:text-[#8B1D2C]"
          >
            Shop
          </button>
        </li>

        {/* Category */}

        {product.category?._id && (
          <li className="flex items-center gap-2">
            <ChevronRight
              size={14}
              className="text-gray-400"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => navigate(`/shop?category=${product.category._id}`)}
              className="cursor-pointer text-gray-500 transition hover:text-[#8B1D2C]"
            >
              {product.category.name}
            </button>
          </li>
        )}

        {/* Current Product */}

        <li aria-current="page" className="flex items-center gap-2">
          <ChevronRight
            size={14}
            className="shrink-0 text-gray-400"
            aria-hidden="true"
          />

          <span className="line-clamp-1 font-semibold text-[#8B1D2C]">
            {product.name}
          </span>
        </li>
      </ol>
    </nav>
  );
}

export default ProductBreadcrumbs;
