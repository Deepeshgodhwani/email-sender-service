const cron = require('node-cron');

function scheduleDailyReminders({ jobRepository, emailService, timezone }) {
  // Monday through Friday at 10:00 AM in the configured timezone.
  return cron.schedule('0 10 * * 1-5', async () => {
    const jobs = await jobRepository.findAll();
    console.log(`Starting daily email run for ${jobs.length} job(s).`);
    const result = await emailService.sendDailyReminders(jobs);
    console.log('Daily email run complete:', result);
  }, { timezone });
}

module.exports = { scheduleDailyReminders };
