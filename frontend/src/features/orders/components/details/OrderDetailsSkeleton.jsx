const SkeletonCard = ({ rows = 3 }) => {
  return (
    <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
      <div className="mb-5 h-5 w-36 rounded-md bg-neutral-200" />

      <div className="space-y-4">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <div className="h-4 w-28 rounded bg-neutral-100" />

            <div className="h-4 w-20 rounded bg-neutral-200" />
          </div>
        ))}
      </div>
    </div>
  );
};

const OrderDetailsSkeleton = () => {
  return (
    <div role="status">
      <span className="sr-only">Loading order details...</span>

      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        {/* Header Banner Skeleton */}

        <div className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-xs sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="h-7 w-36 rounded-full bg-neutral-200" />
            <div className="h-6 w-24 rounded-full bg-neutral-200" />
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="h-8 w-48 rounded-lg bg-neutral-200" />

              <div className="flex gap-3">
                <div className="h-6 w-32 rounded-lg bg-neutral-100" />
                <div className="h-5 w-36 rounded bg-neutral-100" />
              </div>
            </div>

            <div className="h-10 w-24 rounded-xl bg-neutral-200" />
          </div>
        </div>

        {/* Main Content Skeleton */}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Left Column */}

          <div className="space-y-6">
            {/* Order Items Skeleton */}

            <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs sm:p-6">
              <div className="mb-5 h-5 w-32 rounded bg-neutral-200" />

              {Array.from({ length: 2 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 border-t border-neutral-100 py-5"
                >
                  <div className="h-20 w-20 shrink-0 rounded-xl bg-neutral-200 sm:h-24 sm:w-24" />

                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-3/4 rounded bg-neutral-200" />

                    <div className="h-4 w-1/2 rounded bg-neutral-100" />

                    <div className="h-4 w-1/3 rounded bg-neutral-100" />

                    <div className="h-5 w-20 rounded bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column */}

          <div className="space-y-6">
            <SkeletonCard rows={5} />

            <SkeletonCard rows={3} />

            <SkeletonCard rows={5} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsSkeleton;
