import {
  INVOICE_ELIGIBLE_ORDER_STATUSES,
  INVOICE_ELIGIBLE_PAYMENT_STATUSES,
} from "../../constants/invoiceConstants.js";

export const isInvoiceEligible = (order) => {
  if (!order) {
    return false;
  }

  const isOrderEligible = INVOICE_ELIGIBLE_ORDER_STATUSES.includes(
    order.orderStatus,
  );

  const isPaymentEligible = INVOICE_ELIGIBLE_PAYMENT_STATUSES.includes(
    order.paymentStatus,
  );

  const deliveredTime = order.deliveredAt
    ? new Date(order.deliveredAt).getTime()
    : NaN;

  const hasValidDeliveryDate =
    Number.isFinite(deliveredTime) && deliveredTime <= Date.now();

  return isOrderEligible && isPaymentEligible && hasValidDeliveryDate;
};
