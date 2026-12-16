import PDFDocument from "pdfkit";

const COLORS = {
  primary: "#0B1324",
  crimson: "#8B1D2C",
  crimsonBright: "#C81E3A",
  crimsonSoft: "#FDF2F4",
  roseText: "#E5A8B0",
  text: "#0F172A",
  muted: "#64748B",
  slateLight: "#CBD5E1",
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
  // Top brand accent strip across page width
  doc.rect(0, 0, doc.page.width, 6).fill(COLORS.crimson);

  // Dark stadium navy header card
  doc.roundedRect(40, 34, 515, 84, 8).fill(COLORS.primary);

  // Crimson accent pillar inside left side of banner
  doc.rect(52, 50, 4, 48).fill(COLORS.crimsonBright);

  doc
    .font("Helvetica-Bold")
    .fontSize(22)
    .fillColor(COLORS.white)
    .text("CAMP NOU", 66, 51, {
      width: 220,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor(COLORS.roseText)
    .text("FOOTBALL STORE", 66, 79, {
      width: 220,
      characterSpacing: 1.5,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(20)
    .fillColor(COLORS.white)
    .text("INVOICE", 285, 48, {
      width: 252,
      align: "right",
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .fillColor(COLORS.roseText)
    .text(invoice.invoiceNumber, 285, 74, {
      width: 252,
      align: "right",
    });

  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor(COLORS.slateLight)
    .text(formatDate(invoice.invoiceDate), 285, 89, {
      width: 252,
      align: "right",
    });

  // Crimson underline beneath banner
  doc
    .moveTo(40, 126)
    .lineTo(555, 126)
    .lineWidth(1.5)
    .strokeColor(COLORS.crimson)
    .stroke();

  doc.y = 142;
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

  const customerText = [customer.name, customer.email, ...addressLines]
    .filter(Boolean)
    .join("\n");

  const orderLines = [
    ["Order", invoice.orderNumber],
    ["Order Date", formatDate(invoice.orderDate)],
    ["Payment", paymentMethod],
    ["Payment Status", formatStatus(invoice.paymentStatus)],
    ["Order Status", formatStatus(invoice.orderStatus)],
  ];

  const startY = doc.y;

  doc.font("Helvetica").fontSize(9.5);
  const customerTextHeight = doc.heightOfString(customerText, {
    width: 224,
    lineGap: 3,
  });

  const leftContentHeight = 36 + customerTextHeight + 14;
  const rightContentHeight = 36 + orderLines.length * 19 + 14;
  const cardHeight = Math.max(leftContentHeight, rightContentHeight, 138);

  // Left card background & border
  doc
    .roundedRect(40, startY, 250, cardHeight, 6)
    .fillAndStroke(COLORS.light, COLORS.border);

  // Right card background & border
  doc
    .roundedRect(305, startY, 250, cardHeight, 6)
    .fillAndStroke(COLORS.light, COLORS.border);

  // Left card header
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(COLORS.crimson)
    .text("CUSTOMER & DELIVERY ADDRESS", 53, startY + 14, {
      width: 224,
    });

  doc
    .moveTo(53, startY + 28)
    .lineTo(277, startY + 28)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke();

  doc
    .font("Helvetica")
    .fontSize(9.5)
    .fillColor(COLORS.text)
    .text(customerText, 53, startY + 36, {
      width: 224,
      lineGap: 3,
    });

  // Right card header
  doc
    .font("Helvetica-Bold")
    .fontSize(8.5)
    .fillColor(COLORS.crimson)
    .text("ORDER INFORMATION", 318, startY + 14, {
      width: 224,
    });

  doc
    .moveTo(318, startY + 28)
    .lineTo(542, startY + 28)
    .lineWidth(0.5)
    .strokeColor(COLORS.border)
    .stroke();

  let rowY = startY + 37;

  for (const [label, value] of orderLines) {
    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor(COLORS.muted)
      .text(label, 318, rowY, {
        width: 85,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(9)
      .fillColor(COLORS.text)
      .text(String(value), 405, rowY, {
        width: 137,
        align: "right",
      });

    rowY += 19;
  }

  doc.y = startY + cardHeight + 24;
};

const drawTableHeader = (doc) => {
  const y = doc.y;

  doc.roundedRect(40, y, 515, 30, 5).fill(COLORS.primary);
  doc.rect(40, y + 28, 515, 2).fill(COLORS.crimson);

  doc.font("Helvetica-Bold").fontSize(8.5).fillColor(COLORS.white);

  doc.text("PRODUCT", 52, y + 10, {
    width: 193,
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
    width: 123,
    align: "right",
  });

  doc.y = y + 32;
};

const drawItems = (doc, items) => {
  drawTableHeader(doc);

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];
    const productDetails = [item.color, item.size].filter(Boolean).join(" / ");

    doc.font("Helvetica-Bold").fontSize(10);

    const nameHeight = doc.heightOfString(item.name, { width: 193 });

    doc.font("Helvetica").fontSize(9);

    const detailsHeight = doc.heightOfString(productDetails, { width: 193 });

    const rowHeight = Math.max(52, nameHeight + detailsHeight + 24);

    if (doc.y + rowHeight > doc.page.height - 60) {
      doc.addPage();
      drawTableHeader(doc);
    }

    const y = doc.y;

    if (index % 2 === 1) {
      doc.rect(40, y, 515, rowHeight).fill(COLORS.light);
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor(COLORS.text)
      .text(item.name, 52, y + 10, {
        width: 193,
      });

    doc
      .font("Helvetica")
      .fontSize(8.5)
      .fillColor(COLORS.muted)
      .text(productDetails, 52, y + 13 + nameHeight, {
        width: 193,
      });

    doc.font("Helvetica").fontSize(10).fillColor(COLORS.text);

    doc.text(String(item.quantity), 250, y + 12, {
      width: 45,
      align: "center",
    });

    doc.text(formatMoney(item.finalPrice), 300, y + 12, {
      width: 110,
      align: "right",
    });

    doc.font("Helvetica-Bold").fontSize(10).fillColor(COLORS.text);

    doc.text(formatMoney(item.itemTotal), 420, y + 12, {
      width: 123,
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

  doc.y += 22;
};

const drawPriceSummary = (doc, pricing) => {
  if (doc.y + 160 > doc.page.height - 60) {
    doc.addPage();
  }

  const summaryStartY = doc.y;

  const rows = [
    ["Subtotal", formatMoney(pricing.subtotal)],
    ["Discount", `- ${formatMoney(pricing.discount)}`],
    ["Shipping", formatMoney(pricing.shippingCharge)],
    ["Tax", formatMoney(pricing.tax)],
  ];

  const boxHeight = rows.length * 24 + 18;

  doc
    .roundedRect(300, summaryStartY, 255, boxHeight, 6)
    .fillAndStroke(COLORS.light, COLORS.border);

  doc.y = summaryStartY + 12;

  for (const [label, value] of rows) {
    const y = doc.y;

    doc
      .font("Helvetica")
      .fontSize(9.5)
      .fillColor(COLORS.muted)
      .text(label, 314, y, {
        width: 96,
      });

    doc
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .fillColor(label === "Discount" ? COLORS.crimson : COLORS.text)
      .text(value, 412, y, {
        width: 129,
        align: "right",
      });

    doc.y = y + 24;
  }

  const totalY = summaryStartY + boxHeight + 8;

  doc.roundedRect(300, totalY, 255, 40, 6).fill(COLORS.primary);
  doc.rect(300, totalY + 6, 4, 28).fill(COLORS.crimsonBright);

  doc
    .font("Helvetica-Bold")
    .fontSize(10.5)
    .fillColor(COLORS.white)
    .text("TOTAL", 314, totalY + 14, {
      width: 85,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor(COLORS.white)
    .text(formatMoney(pricing.totalAmount), 400, totalY + 13, {
      width: 141,
      align: "right",
    });

  doc.y = totalY + 62;
};

const drawFooter = (doc) => {
  if (doc.y + 70 > doc.page.height - 40) {
    doc.addPage();
  }

  const y = doc.y;

  doc
    .moveTo(40, y)
    .lineTo(555, y)
    .lineWidth(0.75)
    .strokeColor(COLORS.crimson)
    .stroke();

  doc
    .font("Helvetica-Bold")
    .fontSize(10)
    .fillColor(COLORS.primary)
    .text("Thank you for shopping with CAMP NOU.", 40, y + 16, {
      width: 515,
      align: "center",
    });

  doc
    .font("Helvetica")
    .fontSize(8.5)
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
