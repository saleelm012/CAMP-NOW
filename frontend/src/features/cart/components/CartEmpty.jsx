import { ShoppingCart, ShoppingBag, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CartEmpty = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-105 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">

      {/* Empty Cart Icon */}

      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#8B1D2C]/10">
        <ShoppingCart
          size={42}
          strokeWidth={1.5}
          className="text-[#8B1D2C]"
        />
      </div>

      {/* Empty Cart Message */}

      <h2 className="mt-6 text-2xl font-bold text-gray-900">
        Your cart is empty
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
        Looks like you haven't added any products to your
        cart yet.
      </p>

      {/* Continue Shopping Button */}

      <button
        type="button"
        onClick={() => navigate("/shop")}
        className="mt-7 flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#8B1D2C] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#701724]"
      >
        <ShoppingBag size={18} />

        Continue Shopping

        <ArrowRight size={17} />
      </button>

    </div>
  );
};

export default CartEmpty;