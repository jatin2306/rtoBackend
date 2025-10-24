const nodemailer = require("nodemailer");

function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP configuration missing: ensure SMTP_HOST, SMTP_USER, SMTP_PASS are set"
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function sendOtpEmail({ toEmail, otp }) {
  const transporter = createTransport();
  const from = process.env.MAIL_FROM;

  const info = await transporter.sendMail({
    from,
    to: toEmail,
    subject: "Your OTP Code",
    text: `Your OTP code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your OTP code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  });
  try {
    const previewUrl = require("nodemailer").getTestMessageUrl(info);
    if (previewUrl) {
      console.log("Email sent (preview):", previewUrl);
    } else {
      console.log("Email sent, messageId:", info.messageId);
    }
  } catch (_) {
  }
  return info;
}

module.exports = {
  sendOtpEmail,
};
