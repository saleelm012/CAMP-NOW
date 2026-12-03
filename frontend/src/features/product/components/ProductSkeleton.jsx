function ProductSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-2xs"
    >
      <div className="relative aspect-square w-full border-b border-gray-100 bg-gray-200">
        <div className="absolute left-3 top-3 h-6 w-16 rounded-md bg-gray-300" />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 h-3 w-20 rounded bg-gray-200" />

        <div className="h-5 w-4/5 rounded bg-gray-200" />

        <div className="mt-3 flex items-center gap-2">
          <div className="h-6 w-24 rounded bg-gray-200" />

          <div className="h-4 w-16 rounded bg-gray-200" />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3.5">
          <div className="h-3 w-16 rounded bg-gray-200" />
          <div className="h-3 w-10 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

export default ProductSkeleton;
