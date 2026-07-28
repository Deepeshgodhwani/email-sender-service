const nodemailer = require('nodemailer');
const { buildJobApplicationEmail } = require('./emailTemplateService');

class EmailService {
  constructor({ smtp, isConfigured }) {
    this.smtp = smtp;
    this.isConfigured = isConfigured;
    this.transporter = null;
  }

  getTransporter() {
    if (!this.isConfigured()) return null;
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.smtp.host,
        port: this.smtp.port,
        secure: this.smtp.secure,
        auth: { user: this.smtp.user, pass: this.smtp.pass },
      });
    }
    return this.transporter;
  }

  async sendJobReminder(job) {
    const transporter = this.getTransporter();
    if (!transporter) throw new Error('SMTP is not configured');

    console.log(`[email] sending recipient=${job.email} role="${job.role}"`);
    try {
      const email = buildJobApplicationEmail(job);
      const result = await transporter.sendMail({
        from: this.smtp.from,
        to: job.email,
        ...email,
      });
      console.log(`[email] sent recipient=${job.email} messageId=${result.messageId}`);
      return result;
    } catch (error) {
      console.error(`[email] failed recipient=${job.email} error=${error.message}`);
      throw error;
    }
  }

  async sendDailyReminders(jobs, onSent) {
    if (!this.isConfigured()) {
      console.warn('Daily email run skipped: SMTP environment variables are not configured.');
      return { sent: 0, failed: 0, skipped: jobs.length };
    }

    console.log(`[email] batch started recipients=${jobs.length}`);
    const results = await Promise.allSettled(jobs.map(async (job) => {
      const result = await this.sendJobReminder(job);
      if (onSent) await onSent(job);
      return result;
    }));
    const failed = results.filter((result) => result.status === 'rejected');
    const summary = { sent: results.length - failed.length, failed: failed.length, skipped: 0 };
    console.log(`[email] batch complete sent=${summary.sent} failed=${summary.failed} skipped=${summary.skipped}`);
    return summary;
  }
}

module.exports = { EmailService };
