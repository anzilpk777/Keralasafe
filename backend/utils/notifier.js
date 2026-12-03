/**
 * Mock Notification Service
 * Logs notifications to console to simulate SMS/Email/WhatsApp alert deliveries.
 */

const sendEmail = (to, subject, body) => {
  console.log('==================================================');
  console.log(`[MOCK EMAIL SENT]`);
  console.log(`To:      ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Body:    ${body}`);
  console.log('==================================================');
  return Promise.resolve(true);
};

const sendSMS = (phone, message) => {
  console.log('==================================================');
  console.log(`[MOCK SMS SENT]`);
  console.log(`Phone:   ${phone}`);
  console.log(`Message: ${message}`);
  console.log('==================================================');
  return Promise.resolve(true);
};

const sendWhatsApp = (phone, message) => {
  console.log('==================================================');
  console.log(`[MOCK WHATSAPP SENT]`);
  console.log(`Phone:   ${phone}`);
  console.log(`Message: ${message}`);
  console.log('==================================================');
  return Promise.resolve(true);
};

module.exports = {
  sendEmail,
  sendSMS,
  sendWhatsApp,
};
