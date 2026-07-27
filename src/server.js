require('dotenv').config();

const { createApp } = require('./app');
const { config, isSmtpConfigured } = require('./config/env');
const { createMongoCollection } = require('./config/mongo');
const { MongoJobRepository } = require('./repositories/jobRepository');
const { EmailService } = require('./services/emailService');
// const { scheduleDailyReminders } = require('./services/schedulerService');

async function start() {
  const { client, collection } = await createMongoCollection(config.mongo);
  const jobRepository = new MongoJobRepository(collection);
  const emailService = new EmailService({ smtp: config.smtp, isConfigured: isSmtpConfigured });
  const app = createApp({ jobRepository, emailService, isSmtpConfigured, corsOrigin: config.corsOrigin });

  // Automatic daily sends are disabled. Use POST /api/jobs/send-active for manual delivery.
  // scheduleDailyReminders({ jobRepository, emailService, timezone: config.timezone });
  const server = app.listen(config.port, () => {
    console.log(`Email sender service listening on port ${config.port} (${config.timezone})`);
  });

  const shutdown = async () => {
    server.close();
    await client.close();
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
