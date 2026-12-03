import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, ArrowUpRight } from "lucide-react";

// Category image component
const CategoryImage = ({ image }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden border-b border-gray-100 bg-gray-100">
      {image && !imageFailed ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-[#8B1D2C]/8 via-gray-50 to-gray-100">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#8B1D2C]/15 bg-white text-[#8B1D2C] shadow-xs transition-transform duration-300 group-hover:scale-105">
            <LayoutGrid size={30} />
          </div>
        </div>
      )}
    </div>
  );
};

const CategoryCard = ({ category }) => {
  const navigate = useNavigate();

  const handleCategoryClick = () => {
    navigate(`/shop?category=${category._id}`);
  };

  return (
    <button
      type="button"
      onClick={handleCategoryClick}
      className="group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white text-left shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-[#8B1D2C]/40 hover:shadow-lg"
    >
      {/* Category Image */}
      <CategoryImage
        key={category.image?.url || "no-image"}
        image={category.image?.url}
      />

      {/* Category Details */}
      <div className="flex w-full flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-gray-900 transition-colors group-hover:text-[#8B1D2C] sm:text-xl">
            {category.name}
          </h2>

          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-all duration-200 group-hover:bg-[#8B1D2C] group-hover:text-white">
            <ArrowUpRight size={17} />
          </span>
        </div>

        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-gray-500">
          {category.description || "Explore our collection"}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="inline-flex items-center rounded-full border border-gray-200/80 bg-[#FBFBFC] px-3 py-1 text-xs font-semibold text-gray-700">
            {category.productCount}{" "}
            {category.productCount === 1 ? "Product" : "Products"}
          </span>

          <span className="text-xs font-bold text-[#8B1D2C] transition-transform duration-200 group-hover:translate-x-0.5">
            Shop Now →
          </span>
        </div>
      </div>
    </button>
  );
};

export default CategoryCard;
