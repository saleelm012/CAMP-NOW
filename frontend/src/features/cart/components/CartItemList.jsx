import CartItem from "./CartItem";

const CartItemList = ({
  items,
  onQuantityChange,
  onRemove,
  actionLoading,
}) => {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <CartItem
          key={item._id}
          item={item}
          onQuantityChange={onQuantityChange}
          onRemove={onRemove}
          actionLoading={actionLoading}
        />
      ))}
    </div>
  );
};

export default CartItemList;