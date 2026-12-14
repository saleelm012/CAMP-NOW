const OrderListSkeleton = () => {
  return (
    <div className="space-y-4" role="status" aria-label="Loading orders">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="animate-pulse overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs"
        >
          <div className="h-1 w-full bg-neutral-200" />

          {/* Header Skeleton */}

          <div className="flex items-center justify-between gap-4 border-b border-neutral-100 bg-neutral-50/70 px-5 py-4 sm:px-6">
            <div className="space-y-2">
              <div className="h-3 w-16 rounded-md bg-neutral-200" />

              <div className="h-4 w-44 max-w-full rounded-md bg-neutral-200" />

              <div className="h-3 w-28 rounded-md bg-neutral-200" />
            </div>

            <div className="h-7 w-24 shrink-0 rounded-full bg-neutral-200" />
          </div>

          {/* Product Skeleton */}

          <div className="flex items-center gap-4 px-5 py-4 sm:px-6">
            <div className="h-20 w-20 shrink-0 rounded-xl bg-neutral-200" />

            <div className="min-w-0 flex-1 space-y-3">
              <div className="h-4 w-3/4 rounded-md bg-neutral-200" />

              <div className="h-3 w-24 rounded-md bg-neutral-200" />

              <div className="h-3 w-16 rounded-md bg-neutral-200" />

              <div className="h-4 w-20 rounded-md bg-neutral-200" />
            </div>
          </div>

          {/* Payment And Price Skeleton */}

          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 bg-neutral-50/40 px-5 py-4 sm:px-6">
            <div className="space-y-2">
              <div className="h-3 w-28 rounded-md bg-neutral-200" />

              <div className="h-6 w-16 rounded-full bg-neutral-200" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 rounded-md bg-neutral-200" />

              <div className="h-5 w-24 rounded-md bg-neutral-200" />
            </div>
          </div>

          {/* Button Skeleton */}

          <div className="flex justify-end border-t border-neutral-100/80 px-5 py-4 sm:px-6">
            <div className="h-10 w-32 rounded-xl bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderListSkeleton;
