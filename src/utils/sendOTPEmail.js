// src/utils/sendOTPEmail.js

const nodemailer = require("nodemailer");

const sendOTPEmail = async (to, otp) => {
  try {
    // إعداد transporter مع Gmail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Gmail
        pass: process.env.EMAIL_PASS   // App Password
      }
    });

    // إعداد رسالة البريد الإلكتروني
    const mailOptions = {
      from: `"BeachFlow " <${process.env.EMAIL_USER}>`,
      to: to,
      subject: "Your BeachFlow Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; text-align: center;">
          <h2>Welcome to BeachFlow!</h2>
          <p>Your verification code is:</p>
          <h1 style="color: #1E90FF;">${otp}</h1>
          <p>This code will expire in 10 minutes.</p>
          <p>🌊 BeachFlow Team</p>
        </div>
      `
    };

    // إرسال البريد الإلكتروني
    await transporter.sendMail(mailOptions);
    console.log(`OTP sent successfully to ${to}: ${otp}`);
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw new Error("Failed to send OTP email");
  }
};

module.exports = sendOTPEmail;