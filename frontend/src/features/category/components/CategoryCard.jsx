import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, ArrowUpRight } from "lucide-react";

// Category image component
const CategoryImage = ({ image }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
      {image && !imageFailed ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#8B1D2C]/5">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#8B1D2C]/10 text-[#8B1D2C]">
            <LayoutGrid size={36} />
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
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#8B1D2C] hover:shadow-lg"
    >
      {/* Category Image */}
      <CategoryImage
        key={category.image?.url || "no-image"}
        image={category.image?.url}
      />

      {/* Category Details */}
      <div className="flex w-full flex-1 flex-col p-6">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900">
            {category.name}
          </h2>

          <ArrowUpRight
            size={20}
            className="shrink-0 text-gray-400 transition-colors group-hover:text-[#8B1D2C]"
          />
        </div>

        <p className="mb-5 text-sm leading-relaxed text-gray-500">
          {category.description || "Explore our collection"}
        </p>

        <div className="mt-auto">
          <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            {category.productCount}{" "}
            {category.productCount === 1 ? "Product" : "Products"}
          </span>
        </div>
      </div>
    </button>
  );
};

export default CategoryCard;
