require('dotenv').config();

const { createApp } = require('./app');
const { config, isSmtpConfigured } = require('./config/env');
const { createMongoCollection } = require('./config/mongo');
const { MongoJobRepository } = require('./repositories/jobRepository');
const { DeferredJobRepository } = require('./repositories/deferredJobRepository');
const { EmailService } = require('./services/emailService');
// const { scheduleDailyReminders } = require('./services/schedulerService');

const DATABASE_RETRY_DELAY_MS = 15000;

async function start() {
  const jobRepository = new DeferredJobRepository();
  const emailService = new EmailService({
    smtp: config.smtp,
    isConfigured: isSmtpConfigured,
    sendIntervalMs: config.emailSendIntervalMs,
  });
  const app = createApp({
    jobRepository,
    emailService,
    isSmtpConfigured,
    isDatabaseReady: () => jobRepository.isReady(),
    corsOrigin: config.corsOrigin,
  });

  let client;
  let retryTimer;
  let isShuttingDown = false;

  const connectDatabase = async () => {
    try {
      const connection = await createMongoCollection(config.mongo);
      client = connection.client;
      jobRepository.set(new MongoJobRepository(connection.collection));
      console.log('MongoDB connected.');
      // Automatic daily sends are disabled. Use GET /api/jobs/send-active for manual delivery.
      // scheduleDailyReminders({ jobRepository, emailService, timezone: config.timezone });
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}. Retrying in ${DATABASE_RETRY_DELAY_MS / 1000}s.`);
      if (!isShuttingDown) retryTimer = setTimeout(connectDatabase, DATABASE_RETRY_DELAY_MS);
    }
  };

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`Email sender service listening on port ${config.port} (${config.timezone})`);
  });
  void connectDatabase();

  const shutdown = async () => {
    isShuttingDown = true;
    clearTimeout(retryTimer);
    server.close();
    if (client) await client.close();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to start email sender service:', error.message);
    process.exit(1);
  });
}

module.exports = { start };
