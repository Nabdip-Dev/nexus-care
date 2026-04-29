const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendOTP = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: `"Nexus Care" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify Your Email - Nexus Care',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c7da0;">Welcome to Nexus Care</h2>
          <p>Your OTP for email verification is:</p>
          <div style="background: #f0f4f8; padding: 15px; text-align: center; font-size: 32px; letter-spacing: 5px; font-weight: bold;">
            ${otp}
          </div>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">Nexus Care - Your Health, Our Priority</p>
        </div>
      `
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

const sendAppointmentConfirmation = async (email, appointmentDetails) => {
  try {
    await transporter.sendMail({
      from: `"Nexus Care" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Appointment Confirmed - Nexus Care',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Appointment Confirmed</h2>
          <p>Your appointment has been confirmed with the following details:</p>
          <ul>
            <li><strong>Doctor:</strong> ${appointmentDetails.doctorName}</li>
            <li><strong>Date:</strong> ${appointmentDetails.date}</li>
            <li><strong>Time:</strong> ${appointmentDetails.time}</li>
            <li><strong>Type:</strong> ${appointmentDetails.type}</li>
          </ul>
          <p>Please arrive 15 minutes before your scheduled time.</p>
          <a href="${process.env.FRONTEND_URL}/appointments" style="background: #2c7da0; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Details</a>
        </div>
      `
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

module.exports = { sendOTP, sendAppointmentConfirmation };