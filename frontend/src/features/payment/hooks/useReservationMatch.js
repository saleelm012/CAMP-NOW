import { useEffect, useState } from "react";

import { recoverOrder } from "../../orders/services/orderService";

const useReservationMatch = ({
  userId,
  pendingAttempt,
  reservation,
  reservationLoading,
  reservationError,
}) => {
  const [verifiedMatch, setVerifiedMatch] = useState(null);

  const idempotencyKey = pendingAttempt?.idempotencyKey;

  const paymentMethod = pendingAttempt?.paymentMethod;

  const reservationOrderId = reservation?.order?._id;

  const canVerify = Boolean(
    userId &&
    idempotencyKey &&
    paymentMethod === "RAZORPAY" &&
    reservation?.found === true &&
    reservationOrderId &&
    !reservationLoading &&
    !reservationError,
  );

  // Verify Whether Both References Belong To The Same Order

  useEffect(() => {
    let ignore = false;

    setVerifiedMatch(null);

    if (!canVerify) return;

    const verifyReservation = async () => {
      try {
        const response = await recoverOrder(idempotencyKey);

        if (ignore) return;

        if (
          response?.found === true &&
          response.order?._id === reservationOrderId &&
          response.order.paymentMethod === "RAZORPAY" &&
          response.order.orderStatus === "pending" &&
          response.order.paymentStatus === "pending" &&
          response.order.inventoryStatus === "reserved"
        ) {
          setVerifiedMatch({
            userId,
            idempotencyKey,
            reservationOrderId,
          });
        }
      } catch {
        if (ignore) return;

        setVerifiedMatch(null);
      }
    };

    verifyReservation();

    return () => {
      ignore = true;
    };
  }, [userId, idempotencyKey, reservationOrderId, canVerify]);

  // Ensure Verification Belongs To Current Order Attempt

  const isSameOrder = Boolean(
    canVerify &&
    verifiedMatch &&
    verifiedMatch.userId === userId &&
    verifiedMatch.idempotencyKey === idempotencyKey &&
    verifiedMatch.reservationOrderId === reservationOrderId,
  );

  return {
    isSameOrder,
  };
};

export default useReservationMatch;
