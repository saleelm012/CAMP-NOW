import { Minus, Plus, Trash2, Package } from "lucide-react";

const CartItem = ({
  item,
  onQuantityChange,
  onRemove,
  actionLoading,
}) => {
  const {
    _id,
    name,
    image,
    color,
    size,
    quantity,
    availableStock,
    pricing,
    isAvailable,
    hasEnoughStock,
    itemSubtotal,
  } = item;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

      <div className="flex gap-4">

        {/* Product Image */}

        <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:h-36 sm:w-32">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package size={32} className="text-gray-400" />
          )}
        </div>

        {/* Product Information */}

        <div className="min-w-0 flex-1">

          <h3 className="text-base font-semibold text-gray-900">
            {name}
          </h3>

          <div className="mt-2 space-y-1 text-sm text-gray-500">
            {color && <p>Color: {color}</p>}
            {size && <p>Size: {size}</p>}
          </div>

          {/* Product Price */}

          {pricing && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-bold text-gray-900">
                ₹{pricing.finalPrice.toLocaleString("en-IN")}
              </span>

              {pricing.discountPercentage > 0 && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{pricing.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          )}

          {/* Stock Status */}

          {!isAvailable ? (
            <p className="mt-2 text-sm font-medium text-red-600">
              Product unavailable
            </p>
          ) : !hasEnoughStock ? (
            <p className="mt-2 text-sm font-medium text-red-600">
              Only {availableStock} units available
            </p>
          ) : null}

          {/* Quantity and Remove Controls */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

            <div className="flex items-center overflow-hidden rounded-lg border border-gray-200">

              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={
                  actionLoading ||
                  !isAvailable ||
                  quantity <= 1
                }
                onClick={() =>
                  onQuantityChange(_id, quantity - 1)
                }
                className="cursor-pointer p-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus size={16} />
              </button>

              <span className="min-w-10 text-center text-sm font-semibold">
                {quantity}
              </span>

              <button
                type="button"
                aria-label="Increase quantity"
                disabled={
                  actionLoading ||
                  !isAvailable ||
                  quantity >= availableStock
                }
                onClick={() =>
                  onQuantityChange(_id, quantity + 1)
                }
                className="cursor-pointer p-2 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus size={16} />
              </button>

            </div>

            {/* Remove Button */}

            <button
              type="button"
              aria-label={`Remove ${name} from cart`}
              disabled={actionLoading}
              onClick={() => onRemove(_id)}
              className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} />
              Remove
            </button>

          </div>
        </div>
      </div>

      {/* Item Subtotal */}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className="text-sm text-gray-500">
          Item subtotal
        </span>

        <span className="font-bold text-gray-900">
          ₹{itemSubtotal.toLocaleString("en-IN")}
        </span>
      </div>

    </div>
  );
};

export default CartItem;