const twilio = require('twilio');

let client = null;

try {
  if (process.env.TWILIO_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.warn('Twilio not configured:', error.message);
}

const sendSMS = async (to, message) => {
  if (!client) {
    console.log('SMS would be sent:', { to, message });
    return { success: true, mock: true };
  }
  
  try {
    const result = await client.messages.create({
      body: message,
      to,
      from: process.env.TWILIO_PHONE
    });
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('SMS error:', error);
    return { success: false, error: error.message };
  }
};

const sendAppointmentReminder = async (phone, patientName, doctorName, date, time) => {
  const message = `Nexus Care Reminder: ${patientName}, you have an appointment with Dr. ${doctorName} on ${date} at ${time}. Please arrive 15 minutes early.`;
  return sendSMS(phone, message);
};

const sendPrescriptionReady = async (phone, patientName) => {
  const message = `Nexus Care: ${patientName}, your prescription is ready. Please log in to view and download it.`;
  return sendSMS(phone, message);
};

const sendOrderConfirmation = async (phone, orderId, totalAmount) => {
  const message = `Nexus Care: Your order #${orderId} for $${totalAmount} has been confirmed. Track delivery in your dashboard.`;
  return sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendAppointmentReminder,
  sendPrescriptionReady,
  sendOrderConfirmation
};