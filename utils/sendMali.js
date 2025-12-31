const nodemailer = require("nodemailer");
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false 
  }
});

/**
 * Send email function
 * @param {string} receiverEmail - Recipient email
 * @param {string} message - Email body message
 * @param {string} subject - Email subject
 * @returns {boolean} true if sent successfully, false otherwise
 */
exports.sendMail = async function (receiverEmail, message, subject) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: receiverEmail,
      subject,
      text: message,
      html: `<h3>Hello,</h3><p>${message}</p><p>This OTP is valid for 5 minutes.</p>`,
    });

    console.log(`✅ Email sent successfully to: ${receiverEmail}`);
    return true;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    return false;
  }
};
