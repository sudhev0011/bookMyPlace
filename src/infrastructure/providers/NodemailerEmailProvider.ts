import nodemailer from 'nodemailer';
import { IEmailOptions, IEmailProvider } from '../../domain/providers/IEmailProvider.js';
import { logger } from '../../di/shared.di.js';

export class NodemailerEmailProvider implements IEmailProvider {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(options: IEmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: '"Event Booking Platform" <no-reply@eventbooking.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
      });
    } catch (error) {
      logger.error('Failed to send email:', error);
      // Non-blocking: Do not crash booking creation if email sending fails
    }
  }
}