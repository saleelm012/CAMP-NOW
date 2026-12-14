import PaymentReconciliation from "../../models/PaymentReconciliation.js";

export const recordPaymentForReview = async ({
  orderId,
  paymentId,
  razorpayPaymentId,
  razorpayOrderId,
  reason,
}) => {
  if (
    !orderId ||
    !paymentId ||
    !razorpayPaymentId ||
    !razorpayOrderId ||
    !reason
  ) {
    throw new Error("Missing payment reconciliation information");
  }

  return PaymentReconciliation.findOneAndUpdate(
    {
      razorpayPaymentId,
    },
    {
      $setOnInsert: {
        order: orderId,
        payment: paymentId,
        razorpayPaymentId,
        razorpayOrderId,
        reason,
        status: "pending_review",
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
    },
  );
};
