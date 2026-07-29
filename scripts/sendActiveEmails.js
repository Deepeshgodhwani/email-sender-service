require('dotenv').config();

const { config, isSmtpConfigured } = require('../src/config/env');
const { createMongoCollection } = require('../src/config/mongo');
const { MongoJobRepository } = require('../src/repositories/jobRepository');
const { EmailService } = require('../src/services/emailService');

async function main() {
  if (!isSmtpConfigured()) throw new Error('SMTP environment variables are not configured');

  const { client, collection } = await createMongoCollection(config.mongo);
  try {
    const jobRepository = new MongoJobRepository(collection);
    const emailService = new EmailService({
      smtp: config.smtp,
      isConfigured: isSmtpConfigured,
      sendIntervalMs: config.emailSendIntervalMs,
    });
    const jobs = await jobRepository.findActive();
    const result = await emailService.sendDailyReminders(jobs, (job) => jobRepository.recordEmailSent(job.id));
    console.log(`[email] scheduled batch result sent=${result.sent} failed=${result.failed} skipped=${result.skipped}`);
    if (result.failed > 0) throw new Error(`${result.failed} email(s) failed to send`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`[email] scheduled batch failed error=${error.message}`);
  process.exit(1);
});
