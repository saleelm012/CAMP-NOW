const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

export const formatPrice = (amount) => {
  return currencyFormatter.format(amount / 100);
};
