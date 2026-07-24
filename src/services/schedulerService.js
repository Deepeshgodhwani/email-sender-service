const cron = require('node-cron');

function scheduleDailyReminders({ jobRepository, emailService, timezone }) {
  return cron.schedule('0 10 * * *', async () => {
    const jobs = await jobRepository.findAll();
    console.log(`Starting daily email run for ${jobs.length} job(s).`);
    const result = await emailService.sendDailyReminders(jobs);
    console.log('Daily email run complete:', result);
  }, { timezone });
}

module.exports = { scheduleDailyReminders };
