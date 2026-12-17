import nodemailer from "nodemailer";

// Local SMTP Email Service

const sendSmtpEmail = async (email, subject, text) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_PORT === "465",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject,
    text,
  });
};

// Brevo Email API Service

const sendBrevoEmail = async (email, subject, text) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "CampNou";

  if (!apiKey || !senderEmail) {
    throw new Error("Missing Brevo email configuration");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",

    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },

    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },

      to: [{ email }],

      subject,

      textContent: text,
    }),

    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    console.error("Brevo email delivery failed:", response.status);

    throw new Error("Failed to send email");
  }
};

// OTP Email Service

const sendOtpEmail = async (email, otp) => {
  const subject = "Verify Your Email - Camp Nou Store";

  const text = `Your verification OTP is ${otp}. It expires in 5 minutes.`;

  if (process.env.NODE_ENV === "production") {
    await sendBrevoEmail(email, subject, text);
  } else {
    await sendSmtpEmail(email, subject, text);
  }
};

export default sendOtpEmail;
