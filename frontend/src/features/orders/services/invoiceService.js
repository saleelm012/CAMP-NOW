import api from "../../../axios/axios";

// Download Customer Invoice

export const downloadInvoice = async (orderId) => {
  if (typeof orderId !== "string" || !/^[a-f0-9]{24}$/i.test(orderId)) {
    throw new Error("Invalid order ID");
  }

  try {
    const response = await api.get(
      `/orders/${encodeURIComponent(orderId)}/invoice`,
      { responseType: "blob" },
    );

    const pdf = response.data;

    if (
      !(pdf instanceof Blob) ||
      pdf.size === 0 ||
      !/^application\/pdf(?:;|$)/i.test(pdf.type)
    ) {
      throw new Error("Invalid invoice PDF response");
    }

    const url = URL.createObjectURL(pdf);
    const link = document.createElement("a");

    try {
      link.href = url;
      link.download = `CAMP-NOU-Invoice-${orderId}.pdf`;
      document.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch (error) {
    let message = error.response?.data?.message || error.message;

    if (error.response?.data instanceof Blob) {
      try {
        const data = JSON.parse(await error.response.data.text());
        if (typeof data.message === "string") message = data.message;
      } catch {
        // Keep the fallback message for non-JSON errors.
      }
    }

    throw new Error(message || "Unable to download invoice");
  }
};
