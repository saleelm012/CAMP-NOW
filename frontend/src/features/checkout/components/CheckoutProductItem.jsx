import { Package } from "lucide-react";
import { formatPrice } from "../utils/formatPrice";

const CheckoutProductItem = ({ item }) => {
  const hasDiscount = item.discount > 0;

  return (
    <div className="flex items-start gap-3.5 py-4 first:pt-1 last:pb-1">
      {/* Product Image */}

      <div className="h-22 w-18 shrink-0 overflow-hidden rounded-xl border border-neutral-200/80 bg-[#FBFBFC] sm:h-24 sm:w-20">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400">
            <Package size={24} />
          </div>
        )}
      </div>

      {/* Product Information */}

      <div className="min-w-0 flex-1">
        <h3 className="break-words text-sm font-bold leading-snug text-neutral-900">
          {item.name}
        </h3>

        {/* Variant Details */}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500">
          <span className="capitalize">Color: {item.color}</span>
          <span className="text-neutral-300">•</span>
          <span>Size: {item.size}</span>
          <span className="text-neutral-300">•</span>
          <span>Qty: {item.quantity}</span>
        </div>

        {/* Unit Price */}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-neutral-800 sm:text-sm">
            {formatPrice(item.finalPrice)}
          </span>

          {hasDiscount && (
            <span className="text-xs text-neutral-400 line-through">
              {formatPrice(item.originalPrice)}
            </span>
          )}
        </div>
      </div>

      {/* Item Total */}

      <div className="shrink-0 text-right">
        <p className="text-sm font-extrabold text-neutral-900">
          {formatPrice(item.itemTotal)}
        </p>

        <p className="mt-0.5 text-[11px] font-medium text-neutral-400">
          Item total
        </p>
      </div>
    </div>
  );
};

export default CheckoutProductItem;
