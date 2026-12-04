const CartSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading shopping cart"
      className="animate-pulse"
    >
      <span className="sr-only">Loading shopping cart...</span>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* Cart Items Skeleton */}

        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex gap-4">
                {/* Product Image Skeleton */}

                <div className="h-28 w-24 shrink-0 rounded-xl bg-gray-200 sm:h-36 sm:w-32" />

                {/* Product Information Skeleton */}

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-5 w-3/4 rounded bg-gray-200" />

                  <div className="h-4 w-1/3 rounded bg-gray-200" />

                  <div className="h-4 w-1/4 rounded bg-gray-200" />

                  <div className="h-5 w-24 rounded bg-gray-200" />

                  {/* Quantity and Remove Skeleton */}

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="h-9 w-28 rounded-lg bg-gray-200" />

                    <div className="h-5 w-16 rounded bg-gray-200" />
                  </div>
                </div>
              </div>

              {/* Item Subtotal Skeleton */}

              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                <div className="h-4 w-24 rounded bg-gray-200" />

                <div className="h-5 w-20 rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Skeleton */}

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="h-6 w-40 rounded bg-gray-200" />

          <div className="mt-5 space-y-4 border-t border-gray-100 pt-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="h-4 w-28 rounded bg-gray-200" />

                <div className="h-4 w-16 rounded bg-gray-200" />
              </div>
            ))}
          </div>

          {/* Estimated Total Skeleton */}

          <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-5">
            <div className="h-5 w-28 rounded bg-gray-200" />

            <div className="h-7 w-24 rounded bg-gray-200" />
          </div>

          {/* Checkout Button Skeleton */}

          <div className="mt-6 h-12 w-full rounded-xl bg-gray-200" />

          <div className="mx-auto mt-3 h-3 w-40 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
};

export default CartSkeleton;
