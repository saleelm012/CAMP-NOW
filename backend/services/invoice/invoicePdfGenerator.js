import PDFDocument from "pdfkit";

const COLORS = {
  primary: "#142C49",
  text: "#1E293B",
  muted: "#64748B",
  border: "#E2E8F0",
  light: "#F8FAFC",
  white: "#FFFFFF",
};

const formatMoney = (amount) => {
  return `INR ${(amount / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (date) => {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date));
};

const formatStatus = (status) => {
  return String(status || "")
    .replaceAll("_", " ")
    .toUpperCase();
};

const drawHeader = (doc, invoice) => {
  doc
    .font("Helvetica-Bold")
    .fontSize(26)
    .fillColor(COLORS.primary)
    .text("CAMP NOU", 40, 40, {
      width: 230,
    });

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text("FOOTBALL STORE", 40, 73);

  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor(COLORS.primary)
    .text("INVOICE", 280, 40, {
      width: 275,
      align: "right",
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.text)
    .text(invoice.invoiceNumber, 280, 70, {
      width: 275,
      align: "right",
    });

  doc.text(formatDate(invoice.invoiceDate), 280, 85, {
    width: 275,
    align: "right",
  });

  doc
    .moveTo(40, 110)
    .lineTo(555, 110)
    .lineWidth(2)
    .strokeColor(COLORS.primary)
    .stroke();

  doc.y = 130;
};

const drawCustomerDetails = (doc, invoice) => {
  const address = invoice.deliveryAddress;
  const customer = invoice.customer;

  const addressLines = [
    address.fullName,
    address.addressLine1,
    address.addressLine2,
    address.landmark,
    `${address.city}, ${address.state} - ${address.pincode}`,
    address.country,
    `Phone: ${address.phone}`,
  ].filter(Boolean);

  const startY = doc.y;

  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text("CUSTOMER & DELIVERY ADDRESS", 40, startY, {
      width: 250,
    });

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLORS.text)
    .text(
      [customer.name, customer.email, ...addressLines]
        .filter(Boolean)
        .join("\n"),
      40,
      startY + 20,
      {
        width: 250,
        lineGap: 3,
      },
    );

  const addressEndY = doc.y;

  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLORS.muted)
    .text("ORDER INFORMATION", 320, startY, {
      width: 235,
    });

  const paymentMethod =
    invoice.paymentMethod === "COD"
      ? "Cash on Delivery"
      : invoice.paymentMethod === "RAZORPAY"
        ? invoice.paymentProviderMode === "test"
          ? "Razorpay Test Payment"
          : invoice.paymentProviderMode === "mock"
            ? "Mock Online Payment"
            : "Online Payment"
        : "Unknown Payment Method";

  doc
    .font("Helvetica")
    .fontSize(10)
    .fillColor(COLORS.text)
    .text(
      [
        `Order: ${invoice.orderNumber}`,
        `Order Date: ${formatDate(invoice.orderDate)}`,
        `Payment: ${paymentMethod}`,
        `Payment Status: ${formatStatus(invoice.paymentStatus)}`,
        `Order Status: ${formatStatus(invoice.orderStatus)}`,
      ].join("\n"),
      320,
      startY + 20,
      {
        width: 235,
        lineGap: 5,
      },
    );

  doc.y = Math.max(addressEndY, doc.y) + 25;
};

const drawTableHeader = (doc) => {
  const y = doc.y;

  doc.rect(40, y, 515, 30).fill(COLORS.primary);

  doc.font("Helvetica-Bold").fontSize(9).fillColor(COLORS.white);

  doc.text("PRODUCT", 50, y + 10, {
    width: 195,
  });

  doc.text("QTY", 250, y + 10, {
    width: 45,
    align: "center",
  });

  doc.text("UNIT PRICE", 300, y + 10, {
    width: 110,
    align: "right",
  });

  doc.text("TOTAL", 420, y + 10, {
    width: 125,
    align: "right",
  });

  doc.y = y + 30;
};

const drawItems = (doc, items) => {
  drawTableHeader(doc);

  for (const item of items) {
    const productDetails = [item.color, item.size].filter(Boolean).join(" / ");

    doc.font("Helvetica-Bold").fontSize(10);

    const nameHeight = doc.heightOfString(item.name, { width: 195 });

    doc.font("Helvetica").fontSize(9);

    const detailsHeight = doc.heightOfString(productDetails, { width: 195 });

    const rowHeight = Math.max(52, nameHeight + detailsHeight + 24);

    if (doc.y + rowHeight > doc.page.height - 60) {
      doc.addPage();
      drawTableHeader(doc);
    }

    const y = doc.y;

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(COLORS.text)
      .text(item.name, 50, y + 10, {
        width: 195,
      });

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(productDetails, 50, y + 13 + nameHeight, {
        width: 195,
      });

    doc.font("Helvetica").fontSize(10).fillColor(COLORS.text);

    doc.text(String(item.quantity), 250, y + 10, {
      width: 45,
      align: "center",
    });

    doc.text(formatMoney(item.finalPrice), 300, y + 10, {
      width: 110,
      align: "right",
    });

    doc.text(formatMoney(item.itemTotal), 420, y + 10, {
      width: 125,
      align: "right",
    });

    doc
      .moveTo(40, y + rowHeight)
      .lineTo(555, y + rowHeight)
      .lineWidth(0.5)
      .strokeColor(COLORS.border)
      .stroke();

    doc.y = y + rowHeight;
  }

  doc.y += 20;
};

const drawPriceSummary = (doc, pricing) => {
  if (doc.y + 160 > doc.page.height - 60) {
    doc.addPage();
  }

  const rows = [
    ["Subtotal", formatMoney(pricing.subtotal)],
    ["Discount", `- ${formatMoney(pricing.discount)}`],
    ["Shipping", formatMoney(pricing.shippingCharge)],
    ["Tax", formatMoney(pricing.tax)],
  ];

  for (const [label, value] of rows) {
    const y = doc.y;

    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor(COLORS.muted)
      .text(label, 310, y, {
        width: 100,
      });

    doc.fillColor(COLORS.text).text(value, 415, y, {
      width: 140,
      align: "right",
    });

    doc.y = y + 24;
  }

  const totalY = doc.y + 5;

  doc.rect(300, totalY, 255, 38).fill(COLORS.primary);

  doc
    .font("Helvetica-Bold")
    .fontSize(11)
    .fillColor(COLORS.white)
    .text("TOTAL", 312, totalY + 13, {
      width: 85,
    });

  doc.text(formatMoney(pricing.totalAmount), 400, totalY + 13, {
    width: 143,
    align: "right",
  });

  doc.y = totalY + 58;
};

const drawFooter = (doc) => {
  if (doc.y + 70 > doc.page.height - 40) {
    doc.addPage();
  }

  const y = doc.y;

  doc
    .moveTo(40, y)
    .lineTo(555, y)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLORS.primary)
    .text("Thank you for shopping with CAMP NOU.", 40, y + 15, {
      width: 515,
      align: "center",
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.muted)
    .text("Development invoice - Not a GST tax invoice.", 40, y + 35, {
      width: 515,
      align: "center",
    });
};

export const generateInvoicePdf = (invoice) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      info: {
        Title: invoice.invoiceNumber,
        Author: "CAMP NOU Football Store",
        Subject: "Order Invoice",
      },
    });

    const chunks = [];

    doc.on("data", (chunk) => {
      chunks.push(chunk);
    });

    doc.on("end", () => {
      resolve(Buffer.concat(chunks));
    });

    doc.on("error", reject);

    try {
      drawHeader(doc, invoice);
      drawCustomerDetails(doc, invoice);
      drawItems(doc, invoice.items);
      drawPriceSummary(doc, invoice.pricing);
      drawFooter(doc);

      doc.end();
    } catch (error) {
      doc.destroy();
      reject(error);
    }
  });
};
