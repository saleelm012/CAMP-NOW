import { getCustomerInvoiceData } from "../services/invoice/invoiceService.js";
import { generateInvoicePdf } from "../services/invoice/invoicePdfGenerator.js";

export const downloadInvoice = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  try {
    const userId = req.user?._id;
    const { orderId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const invoice = await getCustomerInvoiceData({ userId, orderId });
    const pdfBuffer = await generateInvoicePdf(invoice);

    const filename = `${String(invoice.invoiceNumber).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    return res.status(200).end(pdfBuffer);
  } catch (error) {
    if ([400, 401, 403, 404, 409].includes(error.statusCode)) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    console.error("Invoice download failed:", error.message);
    return res.status(500).json({ message: "Unable to generate invoice" });
  }
};
