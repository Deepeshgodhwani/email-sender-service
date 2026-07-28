const requiredSmtpKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM'];

const config = {
  port: Number(process.env.PORT) || 3000,
  timezone: process.env.TIMEZONE || 'Asia/Kolkata',
  emailSendIntervalMs: Number(process.env.EMAIL_SEND_INTERVAL_MS) || 500,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  mongo: {
    uri: process.env.MONGODB_URI,
    dbName: process.env.MONGODB_DB || 'email_sender_service',
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM,
  },
};

function isSmtpConfigured() {
  return requiredSmtpKeys.every((key) => Boolean(process.env[key]));
}

module.exports = { config, isSmtpConfigured };
