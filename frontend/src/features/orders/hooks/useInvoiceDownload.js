import { useRef, useState } from "react";

import { downloadInvoice } from "../services/invoiceService";
import { useNotification } from "../../../context/NotificationContext";

const useInvoiceDownload = () => {
  const [downloading, setDownloading] = useState(false);
  const requestInProgress = useRef(false);
  const { showNotification } = useNotification();

  const handleDownloadInvoice = async (orderId) => {
    if (requestInProgress.current) return false;

    requestInProgress.current = true;
    setDownloading(true);

    try {
      await downloadInvoice(orderId);
      showNotification("Invoice download started", "success");
      return true;
    } catch (error) {
      showNotification(error.message || "Unable to download invoice", "error");
      return false;
    } finally {
      requestInProgress.current = false;
      setDownloading(false);
    }
  };

  return { downloading, handleDownloadInvoice };
};

export default useInvoiceDownload;
