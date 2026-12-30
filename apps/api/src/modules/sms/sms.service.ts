import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { DEFAULT_SITE_SETTINGS } from '../cms/default-settings';

export interface SmsConfig {
  enabled: boolean;
  provider: 'FARAZSMS_EDGE' | 'FARAZSMS_LEGACY' | 'KAVENEGAR';
  apiKey: string;
  fromNumber: string;
  otpPatternCode: string;
  resetPatternCode: string;
  orderPatternCode: string;
  otpVarName: string;
}

export interface SmsSendResult {
  ok: boolean;
  provider: string;
  skipped?: boolean;
  error?: string;
}

/**
 * Dynamic, Admin-Configurable Iranian SMS Adapter.
 * Supports FarazSMS / IPPanel Edge API v1 (panel.farazsms.com),
 * FarazSMS Legacy API v2, and Kavenegar — configured live in Admin CMS (`smsConfig`).
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getSmsConfig(): Promise<SmsConfig> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'smsConfig' } });
    const val = (row?.value && typeof row.value === 'object' ? row.value : {}) as Partial<SmsConfig>;
    return {
      ...DEFAULT_SITE_SETTINGS.smsConfig,
      ...val,
      apiKey: (val.apiKey || process.env.SMS_API_KEY || '').trim(),
      fromNumber: (val.fromNumber || process.env.SMS_SENDER || '+9890008361').trim(),
      otpPatternCode: (val.otpPatternCode || process.env.SMS_OTP_TEMPLATE || '').trim(),
      resetPatternCode: (val.resetPatternCode || '').trim(),
      orderPatternCode: (val.orderPatternCode || '').trim(),
      otpVarName: (val.otpVarName || 'code').trim() || 'code',
    };
  }

  private toE164Iran(raw: string): string {
    const digits = raw.replace(/[^\d+]/g, '').trim();
    if (digits.startsWith('+98')) return digits;
    if (digits.startsWith('0098')) return `+${digits.slice(2)}`;
    if (digits.startsWith('98') && digits.length >= 10) return `+${digits}`;
    if (digits.startsWith('0')) return `+98${digits.slice(1)}`;
    return `+98${digits}`;
  }

  private toLocalIran(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('98') && digits.length >= 10) return `0${digits.slice(2)}`;
    if (digits.startsWith('0')) return digits;
    return `0${digits}`;
  }

  private toCleanLineNumber(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('0098')) return digits.slice(4);
    if (digits.startsWith('98') && digits.length > 8) return digits.slice(2);
    return digits || '90008361';
  }

  async sendPattern(
    recipientPhone: string,
    patternCode: string,
    params: Record<string, string>,
  ): Promise<SmsSendResult> {
    const cfg = await this.getSmsConfig();
    if (!cfg.enabled) {
      this.logger.log(`[SMS:DISABLED] Pattern=${patternCode} To=${recipientPhone} Params=${JSON.stringify(params)}`);
      return { ok: true, skipped: true, provider: 'disabled' };
    }
    if (!cfg.apiKey) {
      return { ok: false, provider: cfg.provider, error: 'کلید دسترسی وب‌سرویس (API Key) پیامک تنظیم نشده است.' };
    }
    if (!patternCode.trim()) {
      return { ok: false, provider: cfg.provider, error: 'کد پترن پیامک در پنل مدیریت وارد نشده است.' };
    }

    const e164Recipient = this.toE164Iran(recipientPhone);
    const localRecipient = this.toLocalIran(recipientPhone);
    const cleanLine = this.toCleanLineNumber(cfg.fromNumber || '90008361');
    const e164Sender = this.toE164Iran(cleanLine);

    // 1. Official New FarazSMS Panel (panel.farazsms.com -> https://api.iranpayamak.com/ws/v1/sms/pattern)
    if (cfg.provider === 'FARAZSMS_EDGE') {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        const res = await fetch('https://api.iranpayamak.com/ws/v1/sms/pattern', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'Api-Key': cfg.apiKey,
          },
          body: JSON.stringify({
            code: patternCode.trim(),
            recipient: localRecipient,
            line_number: cleanLine,
            number_format: 'english',
            attributes: params,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        const text = await res.text().catch(() => '');
        if (res.ok) {
          try {
            const parsed = JSON.parse(text) as { status?: string | boolean; message?: string };
            if (parsed?.status === 'error' || parsed?.status === false) {
              return {
                ok: false,
                provider: cfg.provider,
                error: parsed.message || `خطای فراز اس‌ام‌اس: ${text.slice(0, 180)}`,
              };
            }
          } catch {
            // Non-JSON 200 OK
          }
          return { ok: true, provider: cfg.provider };
        }

        // If 401 on api.iranpayamak.com, fall back to edge.ippanel.com in case the user pasted an IPPanel Edge JWT token
        if (res.status === 401) {
          const edgeRes = await fetch('https://edge.ippanel.com/v1/api/send', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: cfg.apiKey,
            },
            body: JSON.stringify({
              sending_type: 'pattern',
              from_number: e164Sender,
              code: patternCode.trim(),
              recipients: [e164Recipient],
              params,
            }),
          });
          if (edgeRes.ok) return { ok: true, provider: 'IPPANEL_EDGE' };
        }

        this.logger.warn(`FarazSMS HTTP ${res.status}: ${text.slice(0, 240)}`);
        return { ok: false, provider: cfg.provider, error: `خطای فراز اس‌ام‌اس (${res.status}): ${text.slice(0, 220)}` };
      } catch (err) {
        this.logger.warn(`FarazSMS exception: ${String(err)}`);
        return { ok: false, provider: cfg.provider, error: err instanceof Error ? err.message : String(err) };
      }
    }

    // 2. FarazSMS / IPPanel Legacy REST API (api2.ippanel.com)
    if (cfg.provider === 'FARAZSMS_LEGACY') {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        const res = await fetch('https://api2.ippanel.com/api/v1/sms/pattern/normal/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: cfg.apiKey,
          },
          body: JSON.stringify({
            code: patternCode.trim(),
            sender: e164Sender,
            recipient: e164Recipient,
            variable: params,
          }),
          signal: controller.signal,
        });
        clearTimeout(timer);
        const text = await res.text().catch(() => '');
        if (!res.ok) {
          return { ok: false, provider: cfg.provider, error: `خطای IPPanel Legacy (${res.status}): ${text.slice(0, 180)}` };
        }
        return { ok: true, provider: cfg.provider };
      } catch (err) {
        return { ok: false, provider: cfg.provider, error: err instanceof Error ? err.message : String(err) };
      }
    }

    // 3. Kavenegar Verify Lookup
    if (cfg.provider === 'KAVENEGAR') {
      try {
        const firstVal = Object.values(params)[0] || '';
        const url = `https://api.kavenegar.com/v1/${encodeURIComponent(cfg.apiKey)}/verify/lookup.json?receptor=${encodeURIComponent(localRecipient)}&token=${encodeURIComponent(firstVal)}&template=${encodeURIComponent(patternCode.trim())}`;
        const res = await fetch(url);
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          return { ok: false, provider: cfg.provider, error: `Kavenegar HTTP ${res.status}: ${text.slice(0, 160)}` };
        }
        return { ok: true, provider: cfg.provider };
      } catch (err) {
        return { ok: false, provider: cfg.provider, error: err instanceof Error ? err.message : String(err) };
      }
    }

    return { ok: true, skipped: true, provider: 'console' };
  }

  async sendOtp(
    phone: string,
    code: string,
    purpose: 'LOGIN' | 'RESET_PASSWORD' = 'LOGIN',
  ): Promise<SmsSendResult> {
    const cfg = await this.getSmsConfig();
    const patternCode =
      purpose === 'RESET_PASSWORD'
        ? cfg.resetPatternCode || cfg.otpPatternCode
        : cfg.otpPatternCode;
    return this.sendPattern(phone, patternCode, { [cfg.otpVarName || 'code']: code });
  }

  async sendTestPattern(phone: string, type: 'otp' | 'reset' = 'otp'): Promise<SmsSendResult> {
    const cfg = await this.getSmsConfig();
    if (!cfg.apiKey) {
      return { ok: false, provider: cfg.provider, error: 'ابتدا کلید دسترسی (API Key) را وارد و ذخیره کنید.' };
    }
    const patternCode = type === 'reset' ? cfg.resetPatternCode || cfg.otpPatternCode : cfg.otpPatternCode;
    if (!patternCode) {
      return { ok: false, provider: cfg.provider, error: 'کد پترن مربوطه وارد نشده است.' };
    }
    const prevEnabled = cfg.enabled;
    // Allow admin test even if toggle is still off, by calling provider directly when enabled is true or warning if off
    if (!prevEnabled) {
      return { ok: false, provider: cfg.provider, error: 'تیک «ارسال پیامک فعال باشد» را بزنید و ذخیره کنید، سپس تست بگیرید.' };
    }
    return this.sendPattern(phone, patternCode, { [cfg.otpVarName || 'code']: '482916' });
  }

  async sendOrderConfirmation(phone: string, orderNumber: string, amountToman: string): Promise<SmsSendResult> {
    const cfg = await this.getSmsConfig();
    if (cfg.enabled && cfg.orderPatternCode) {
      return this.sendPattern(phone, cfg.orderPatternCode, {
        order_number: orderNumber,
        amount: amountToman,
      });
    }
    const ok = await this.sendTransactional(
      phone,
      `اسکانیاچی: سفارش شما با شماره ${orderNumber} به مبلغ ${amountToman} تومان ثبت شد. پشتیبانی: 09153441442`,
    );
    return { ok, provider: cfg.provider };
  }

  async sendTransactional(phone: string, message: string): Promise<boolean> {
    const cfg = await this.getSmsConfig();
    if (!cfg.enabled || !cfg.apiKey) {
      this.logger.log(`[SMS:${cfg.provider}] To=${phone} | ${message}`);
      return true;
    }

    if (cfg.provider === 'KAVENEGAR') {
      try {
        const url = `https://api.kavenegar.com/v1/${encodeURIComponent(cfg.apiKey)}/sms/send.json`;
        const body = new URLSearchParams({
          receptor: this.toLocalIran(phone),
          message,
          ...(cfg.fromNumber ? { sender: cfg.fromNumber } : {}),
        });
        const res = await fetch(url, { method: 'POST', body });
        return res.ok;
      } catch (err) {
        this.logger.warn(`Kavenegar SMS error: ${String(err)}`);
        return false;
      }
    }

    if (cfg.provider === 'FARAZSMS_EDGE') {
      try {
        const res = await fetch('https://edge.ippanel.com/v1/api/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: cfg.apiKey,
          },
          body: JSON.stringify({
            sending_type: 'webservice',
            from_number: this.toE164Iran(cfg.fromNumber || '+9890008361'),
            message,
            params: { recipients: [this.toE164Iran(phone)] },
          }),
        });
        return res.ok;
      } catch (err) {
        this.logger.warn(`FarazSMS Edge transactional error: ${String(err)}`);
        return false;
      }
    }

    this.logger.log(`[SMS:${cfg.provider}] To=${phone} | ${message}`);
    return true;
  }
}
