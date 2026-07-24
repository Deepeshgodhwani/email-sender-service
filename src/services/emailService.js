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

    const email = buildJobApplicationEmail(job);
    return transporter.sendMail({
      from: this.smtp.from,
      to: job.email,
      ...email,
    });
  }

  async sendDailyReminders(jobs) {
    if (!this.isConfigured()) {
      console.warn('Daily email run skipped: SMTP environment variables are not configured.');
      return { sent: 0, failed: 0, skipped: jobs.length };
    }

    const results = await Promise.allSettled(jobs.map((job) => this.sendJobReminder(job)));
    const failed = results.filter((result) => result.status === 'rejected');
    failed.forEach((result) => console.error('Email delivery failed:', result.reason));
    return { sent: results.length - failed.length, failed: failed.length, skipped: 0 };
  }
}

module.exports = { EmailService };
