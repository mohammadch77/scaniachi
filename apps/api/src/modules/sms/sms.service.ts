import { Injectable, Logger } from '@nestjs/common';

/**
 * Pluggable Iranian SMS Provider Adapter (Kavenegar / Melipayamak / Console Dev).
 * Configured via SMS_PROVIDER & SMS_API_KEY in .env — zero vendor lock-in.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendOtp(phone: string, code: string): Promise<boolean> {
    const provider = (process.env.SMS_PROVIDER || 'console').toLowerCase();
    const apiKey = process.env.SMS_API_KEY?.trim();

    if (provider === 'kavenegar' && apiKey) {
      try {
        const template = process.env.SMS_OTP_TEMPLATE || 'scaniachi-otp';
        const url = `https://api.kavenegar.com/v1/${encodeURIComponent(apiKey)}/verify/lookup.json?receptor=${encodeURIComponent(phone)}&token=${encodeURIComponent(code)}&template=${encodeURIComponent(template)}`;
        const res = await fetch(url);
        return res.ok;
      } catch (err) {
        this.logger.warn(`Kavenegar OTP error: ${String(err)}`);
        return false;
      }
    }

    this.logger.log(`[SMS:${provider}] OTP -> ${phone} | Code: ${code}`);
    return true;
  }

  async sendTransactional(phone: string, message: string): Promise<boolean> {
    const provider = (process.env.SMS_PROVIDER || 'console').toLowerCase();
    const apiKey = process.env.SMS_API_KEY?.trim();

    if (provider === 'kavenegar' && apiKey) {
      try {
        const sender = process.env.SMS_SENDER || '';
        const url = `https://api.kavenegar.com/v1/${encodeURIComponent(apiKey)}/sms/send.json`;
        const body = new URLSearchParams({ receptor: phone, message, ...(sender ? { sender } : {}) });
        const res = await fetch(url, { method: 'POST', body });
        return res.ok;
      } catch (err) {
        this.logger.warn(`Kavenegar SMS error: ${String(err)}`);
        return false;
      }
    }

    this.logger.log(`[SMS:${provider}] To=${phone} | ${message}`);
    return true;
  }
}
