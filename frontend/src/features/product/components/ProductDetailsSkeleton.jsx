function ProductDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading product details"
      className="animate-pulse"
    >
      {/* Breadcrumb Skeleton */}

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <div className="h-4 w-12 rounded bg-gray-200" />

        <div className="h-3 w-3 rounded bg-gray-200" />

        <div className="h-4 w-12 rounded bg-gray-200" />

        <div className="h-3 w-3 rounded bg-gray-200" />

        <div className="h-4 w-28 rounded bg-gray-200" />

        <div className="h-3 w-3 rounded bg-gray-200" />

        <div className="h-4 w-40 rounded bg-gray-200" />
      </div>

      {/* Main Product Layout */}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,620px)_minmax(0,1fr)] lg:gap-10">
        {/* Gallery Skeleton */}

        <div className="space-y-4">
          <div className="aspect-square w-full rounded-2xl bg-gray-200" />

          <div className="flex gap-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-20 w-20 rounded-xl bg-gray-200 sm:h-24 sm:w-24"
              />
            ))}
          </div>
        </div>

        {/* Product Information Skeleton */}

        <div className="space-y-6">
          {/* Category */}

          <div className="h-3 w-32 rounded bg-gray-200" />

          {/* Product Name */}

          <div className="space-y-3">
            <div className="h-9 w-11/12 rounded bg-gray-200" />

            <div className="h-9 w-2/3 rounded bg-gray-200" />
          </div>

          {/* Discount & Stock */}

          <div className="flex items-center gap-3">
            <div className="h-6 w-20 rounded-md bg-gray-200" />

            <div className="h-5 w-24 rounded bg-gray-200" />
          </div>

          {/* Pricing */}

          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="h-9 w-36 rounded bg-gray-200" />

              <div className="h-6 w-24 rounded bg-gray-200" />
            </div>

            <div className="h-4 w-36 rounded bg-gray-200" />
          </div>

          {/* Offer */}

          <div className="h-16 w-full rounded-xl bg-gray-200" />

          {/* Variant Selection */}

          <div className="space-y-6 border-y border-gray-200 py-6">
            {/* Colors */}

            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-gray-200" />

              <div className="flex gap-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-11 w-24 rounded-xl bg-gray-200"
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}

            <div className="space-y-3">
              <div className="h-4 w-20 rounded bg-gray-200" />

              <div className="flex gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-12 w-12 rounded-xl bg-gray-200"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Description */}

          <div className="space-y-3">
            <div className="h-5 w-28 rounded bg-gray-200" />

            <div className="h-4 w-full rounded bg-gray-200" />

            <div className="h-4 w-11/12 rounded bg-gray-200" />

            <div className="h-4 w-3/4 rounded bg-gray-200" />
          </div>

          {/* Highlights */}

          <div className="space-y-4 border-t border-gray-200 pt-6">
            <div className="h-5 w-40 rounded bg-gray-200" />

            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-5 w-5 rounded-full bg-gray-200" />

                <div className="h-4 w-40 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsSkeleton;
