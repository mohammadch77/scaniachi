import { Injectable, Logger } from '@nestjs/common';
import { OrderStatus, UserRole } from '@prisma/client';
import * as fs from 'fs/promises';
import * as path from 'path';
import { PrismaService } from '../../common/prisma/prisma.service';
import { formatMoney } from '@scaniachi/shared';
import { DEFAULT_SITE_SETTINGS } from '../cms/default-settings';

interface TelegramUpdate {
  message?: {
    chat: { id: number };
    text?: string;
    from?: { first_name?: string; username?: string };
  };
}

export interface TelegramBotConfig {
  enabled: boolean;
  botToken: string;
  botUsername: string;
  adminChatIds: string;
  apiBaseUrl?: string;
  notifyOnOrder: boolean;
  notifyOnReceipt: boolean;
  notifyOnMissingPart: boolean;
  notifyOnCooperation: boolean;
  notifyOnWithdrawal: boolean;
  notifyOnNewUser: boolean;
}

/**
 * Self-contained, Admin-Configurable Telegram Bot Integration.
 * Reads Bot Token, Admin Chat IDs, and per-event toggles dynamically from DB `SiteSetting`
 * (with .env fallback), and supports sending actual local receipt/part images via sendPhoto.
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getBotConfig(): Promise<TelegramBotConfig> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'telegramBot' } });
    const val = (row?.value && typeof row.value === 'object' ? row.value : {}) as Partial<TelegramBotConfig>;
    return {
      ...DEFAULT_SITE_SETTINGS.telegramBot,
      ...val,
      botToken: (val.botToken || process.env.TELEGRAM_BOT_TOKEN || '').trim(),
      adminChatIds: (val.adminChatIds || process.env.TELEGRAM_ADMIN_CHAT_IDS || '').trim(),
      apiBaseUrl: (val.apiBaseUrl || process.env.TELEGRAM_API_BASE_URL || '').trim(),
    };
  }

  private resolveApiBase(cfg: TelegramBotConfig): string {
    const raw = (cfg.apiBaseUrl || '').trim().replace(/\/+$/, '');
    if (!raw) return 'https://api.telegram.org';
    try {
      const u = new URL(raw);
      const host = u.hostname.toLowerCase();
      if (
        (u.protocol !== 'https:' && u.protocol !== 'http:') ||
        host === 'localhost' ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        host === '::1'
      ) {
        return 'https://api.telegram.org';
      }
      return `${u.origin}${u.pathname}`.replace(/\/+$/, '');
    } catch {
      return 'https://api.telegram.org';
    }
  }

  private parseChatIds(raw: string): string[] {
    return raw
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private escapeHtml(str?: string | null): string {
    if (!str) return '—';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  async sendMessage(chatId: string | number, text: string, overrideToken?: string): Promise<{ ok: boolean; error?: string }> {
    const cfg = await this.getBotConfig();
    const token = (overrideToken ?? cfg.botToken).trim();
    if (!cfg.enabled && !overrideToken) return { ok: false, error: 'ربات تلگرام در تنظیمات غیرفعال است.' };
    if (!token) {
      this.logger.debug(`[TG DRY-RUN -> ${chatId}] ${text.replace(/\n/g, ' | ')}`);
      return { ok: false, error: 'توکن ربات تلگرام (Bot Token) تنظیم نشده است.' };
    }
    const apiBase = this.resolveApiBase(cfg);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`${apiBase}/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return { ok: false, error: `Telegram HTTP ${res.status}: ${errBody.slice(0, 180)}` };
      }
      return { ok: true };
    } catch (err) {
      this.logger.warn(`Telegram sendMessage failed (${apiBase}): ${String(err)}`);
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('abort')) {
        return {
          ok: false,
          error: `اتصال به ${apiBase} با تایم‌اوت مواجه شد (فیلترینگ سرور ایران). لطفاً آدرس Cloudflare Worker را در فیلد «آدرس پروکسی API تلگرام» وارد کنید.`,
        };
      }
      return { ok: false, error: msg };
    }
  }

  private buildMultipartPhoto(
    chatId: string | number,
    captionHtml: string,
    fileBuf: Buffer,
    fileName: string,
    mime: string,
  ): { body: Buffer; contentType: string } {
    const boundary = `----ScaniaChiTG${Date.now().toString(16)}`;
    const parts: Buffer[] = [];
    const pushField = (name: string, value: string) => {
      parts.push(
        Buffer.from(
          `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`,
          'utf8',
        ),
      );
    };
    pushField('chat_id', String(chatId));
    pushField('caption', captionHtml.slice(0, 1020));
    pushField('parse_mode', 'HTML');
    parts.push(
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${fileName}"\r\nContent-Type: ${mime}\r\n\r\n`,
        'utf8',
      ),
    );
    parts.push(fileBuf);
    parts.push(Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8'));
    return {
      body: Buffer.concat(parts),
      contentType: `multipart/form-data; boundary=${boundary}`,
    };
  }

  async sendPhoto(
    chatId: string | number,
    imageUrl: string,
    captionHtml: string,
    overrideToken?: string,
  ): Promise<{ ok: boolean; error?: string }> {
    const cfg = await this.getBotConfig();
    const token = (overrideToken ?? cfg.botToken).trim();
    if (!cfg.enabled && !overrideToken) return { ok: false, error: 'ربات تلگرام غیرفعال است.' };
    if (!token) return { ok: false, error: 'توکن ربات تلگرام تنظیم نشده است.' };

    const apiBase = this.resolveApiBase(cfg);
    const publicSite = (process.env.PUBLIC_SITE_URL || 'https://scaniachi.ir').replace(/\/+$/, '');
    const publicPhotoUrl = imageUrl.startsWith('/') ? `${publicSite}${imageUrl}` : imageUrl;

    // Strategy 1: Send public HTTPS URL via clean JSON POST (most reliable through Cloudflare Workers!)
    if (publicPhotoUrl.startsWith('https://')) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 16000);
        const res = await fetch(`${apiBase}/bot${token}/sendPhoto`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            photo: publicPhotoUrl,
            caption: captionHtml.slice(0, 1020),
            parse_mode: 'HTML',
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (res.ok) return { ok: true };
        const errBody = await res.text().catch(() => '');
        this.logger.warn(`Telegram sendPhoto (URL) HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      } catch (err) {
        this.logger.warn(`Telegram sendPhoto (URL) failed: ${String(err)}`);
      }
    }

    // Strategy 2: Upload raw binary file via deterministic RFC-7578 multipart Buffer with exact Content-Length
    if (imageUrl.startsWith('/uploads/')) {
      try {
        const uploadDir = process.env.UPLOAD_DIR || './uploads';
        const fileName = path.basename(imageUrl);
        const diskPath = path.join(uploadDir, fileName);
        const fileBuf = await fs.readFile(diskPath);
        const ext = path.extname(fileName).toLowerCase();
        const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
        const { body, contentType } = this.buildMultipartPhoto(chatId, captionHtml, fileBuf, fileName, mime);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        const res = await fetch(`${apiBase}/bot${token}/sendPhoto`, {
          method: 'POST',
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(body.length),
          },
          body: new Uint8Array(body),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (res.ok) return { ok: true };
        const errBody = await res.text().catch(() => '');
        this.logger.warn(`Telegram sendPhoto (multipart) HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      } catch (err) {
        this.logger.warn(`Telegram sendPhoto (multipart) failed: ${String(err)}`);
      }
    }

    // Final fallback: text message with full clickable HTTPS image link
    await this.sendMessage(chatId, `${captionHtml}\n\n📎 مشاهده تصویر: ${this.escapeHtml(publicPhotoUrl)}`, token);
    return { ok: false, error: 'ارسال مستقیم تصویر ناموفق بود؛ لینک کامل ارسال شد.' };
  }

  private async getAdminTargets(): Promise<{ cfg: TelegramBotConfig; targets: string[] }> {
    const [cfg, dbAdmins] = await Promise.all([
      this.getBotConfig(),
      this.prisma.user.findMany({
        where: { role: { in: [UserRole.ADMIN, UserRole.STAFF] }, telegramChatId: { not: null } },
        select: { telegramChatId: true },
      }),
    ]);
    const targets = [
      ...new Set([
        ...this.parseChatIds(cfg.adminChatIds),
        ...dbAdmins.map((u) => u.telegramChatId!).filter(Boolean),
      ]),
    ];
    return { cfg, targets };
  }

  async notifyAdmins(text: string): Promise<void> {
    const { cfg, targets } = await this.getAdminTargets();
    if (!cfg.enabled || !cfg.botToken || targets.length === 0) return;
    await Promise.all(targets.map((id) => this.sendMessage(id, text, cfg.botToken)));
  }

  async notifyAdminsPhoto(imageUrl: string | null | undefined, captionHtml: string): Promise<void> {
    const { cfg, targets } = await this.getAdminTargets();
    if (!cfg.enabled || !cfg.botToken || targets.length === 0) return;
    if (imageUrl) {
      await Promise.all(targets.map((id) => this.sendPhoto(id, imageUrl, captionHtml, cfg.botToken)));
    } else {
      await Promise.all(targets.map((id) => this.sendMessage(id, captionHtml, cfg.botToken)));
    }
  }

  async sendTestAlert(): Promise<{ ok: boolean; sentCount: number; errors: string[] }> {
    const { cfg, targets } = await this.getAdminTargets();
    if (!cfg.botToken) {
      return { ok: false, sentCount: 0, errors: ['توکن ربات تلگرام وارد نشده است.'] };
    }
    if (targets.length === 0) {
      return { ok: false, sentCount: 0, errors: ['حداقل یک Chat ID ادمین وارد کنید (مثلاً 123456789).'] };
    }
    const msg =
      `✅ <b>تست اتصال ربات اسکانیاچی موفق بود!</b>\n` +
      `ربات: ${this.escapeHtml(cfg.botUsername)}\n` +
      `زمان: <code>${new Date().toLocaleString('fa-IR')}</code>\n` +
      `از این لحظه تمام سفارش‌ها، رسیدهای کارت‌به‌کارت، استعلام‌ها و فرم‌های سایت به‌صورت لحظه‌ای اینجا ارسال می‌شوند.`;
    const results = await Promise.all(targets.map((id) => this.sendMessage(id, msg, cfg.botToken)));
    const sentCount = results.filter((r) => r.ok).length;
    const errors = results.filter((r) => !r.ok && r.error).map((r) => r.error!);
    return { ok: sentCount > 0, sentCount, errors };
  }

  async notifyNewOrder(order: {
    id: string;
    orderNumber: string;
    paymentMethod?: string;
    payableToman: bigint;
    walletUsedToman: bigint;
    addressSnapshotJson?: unknown;
    customerNote?: string | null;
    user?: { fullName?: string; phone?: string };
    shippingMethod?: { titleFa?: string };
    items: Array<{ titleFa: string; partNumber: string; quantity: number }>;
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnOrder) return;

    const total = order.payableToman + order.walletUsedToman;
    const addr = (order.addressSnapshotJson || {}) as Record<string, string>;
    const payLabel =
      order.paymentMethod === 'BANK_TRANSFER'
        ? 'کارت‌به‌کارت (در انتظار رسید)'
        : order.paymentMethod === 'WALLET'
          ? 'کیف پول'
          : 'درگاه آنلاین';
    const lines = order.items
      .map((i) => `• ${this.escapeHtml(i.titleFa)} (<code>${this.escapeHtml(i.partNumber)}</code>) × ${i.quantity}`)
      .join('\n');

    const msg =
      `🛒 <b>سفارش جدید در اسکانیاچی ثبت شد</b>\n` +
      `شماره سفارش: <code>${this.escapeHtml(order.orderNumber)}</code>\n` +
      `مشتری: <b>${this.escapeHtml(addr.recipientName || order.user?.fullName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(addr.recipientPhone || order.user?.phone)}</code>\n` +
      `مقصد: ${this.escapeHtml(addr.province)} - ${this.escapeHtml(addr.city)}\n` +
      `آدرس: ${this.escapeHtml(addr.fullAddress)}\n` +
      `روش ارسال: ${this.escapeHtml(order.shippingMethod?.titleFa)}\n` +
      `روش پرداخت: <b>${payLabel}</b>\n` +
      `مبلغ کل: <b>${Number(total).toLocaleString('fa-IR')} تومان</b>\n\n` +
      `<b>اقلام سفارش:</b>\n${lines}` +
      (order.customerNote ? `\n\n📝 یادداشت مشتری: ${this.escapeHtml(order.customerNote)}` : '');

    await this.notifyAdmins(msg);
    await this.prisma.order
      .update({ where: { id: order.id }, data: { telegramNotifiedAt: new Date() } })
      .catch(() => undefined);
  }

  async notifyPaymentReceipt(params: {
    orderNumber: string;
    customerName: string;
    phone: string;
    amountToman: bigint | number;
    receiptImageUrl: string;
    refCode?: string | null;
    itemsSummary: string;
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnReceipt) return;

    const caption =
      `💳 <b>رسید کارت‌به‌کارت جدید بارگذاری شد!</b>\n` +
      `شماره سفارش: <code>${this.escapeHtml(params.orderNumber)}</code>\n` +
      `مشتری: <b>${this.escapeHtml(params.customerName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(params.phone)}</code>\n` +
      `مبلغ واریزی: <b>${Number(params.amountToman).toLocaleString('fa-IR')} تومان</b>\n` +
      (params.refCode ? `کد پیگیری / ۴ رقم آخر: <code>${this.escapeHtml(params.refCode)}</code>\n` : '') +
      `اقلام: ${this.escapeHtml(params.itemsSummary)}\n\n` +
      `⚡ برای تأیید نهایی یا رد رسید، وارد پنل مدیریت بخش «کارت‌به‌کارت و رسیدها» شوید.`;

    await this.notifyAdminsPhoto(params.receiptImageUrl, caption);
  }

  async notifyWalletDepositReceipt(params: {
    customerName: string;
    phone: string;
    amountToman: bigint | number;
    receiptImageUrl: string;
    refCode?: string | null;
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnReceipt) return;

    const toman = Number(params.amountToman);
    const rial = toman * 10;
    const caption =
      `💰 <b>درخواست جدید شارژ کیف پول (کارت‌به‌کارت)</b>\n` +
      `کاربر: <b>${this.escapeHtml(params.customerName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(params.phone)}</code>\n` +
      `مبلغ: <b>${toman.toLocaleString('fa-IR')} تومان</b> (${rial.toLocaleString('fa-IR')} ریال)\n` +
      (params.refCode ? `۴ رقم آخر کارت / کد پیگیری: <code>${this.escapeHtml(params.refCode)}</code>\n` : '') +
      `\n⚡ برای تأیید و شارژ خودکار کیف پول، وارد پنل مدیریت بخش «پرداخت، درگاه و باربری» شوید.`;

    await this.notifyAdminsPhoto(params.receiptImageUrl, caption);
  }

  async notifyMissingPart(rec: {
    customerName: string;
    phone: string;
    partName: string;
    partNumber?: string | null;
    truckModel?: string | null;
    description?: string | null;
    imageUrl?: string | null;
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnMissingPart) return;

    const msg =
      `🔎 <b>درخواست جدید قطعه‌ی ناموجود</b>\n` +
      `نام قطعه: <b>${this.escapeHtml(rec.partName)}</b>\n` +
      `شماره فنی (OEM): <code>${this.escapeHtml(rec.partNumber)}</code>\n` +
      `مدل کامیون: ${this.escapeHtml(rec.truckModel)}\n` +
      `نام مشتری: <b>${this.escapeHtml(rec.customerName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(rec.phone)}</code>` +
      (rec.description ? `\nتوضیحات: ${this.escapeHtml(rec.description)}` : '');

    await this.notifyAdminsPhoto(rec.imageUrl, msg);
  }

  async notifyCooperationApplication(app: {
    fullName: string;
    phone: string;
    companyName?: string | null;
    city?: string | null;
    activityType?: string | null;
    description?: string | null;
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnCooperation) return;

    const msg =
      `🤝 <b>فرم جدید درخواست همکاری در فروش</b>\n` +
      `نام و نام خانوادگی: <b>${this.escapeHtml(app.fullName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(app.phone)}</code>\n` +
      `تعمیرگاه / فروشگاه: ${this.escapeHtml(app.companyName)}\n` +
      `شهر: ${this.escapeHtml(app.city)}\n` +
      `نوع فعالیت: ${this.escapeHtml(app.activityType)}` +
      (app.description ? `\nتوضیحات: ${this.escapeHtml(app.description)}` : '');

    await this.notifyAdmins(msg);
  }

  async notifyWithdrawalRequest(wr: {
    amountToman: bigint | number;
    iban: string;
    accountHolder: string;
    user?: { fullName?: string; phone?: string };
  }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnWithdrawal) return;

    const msg =
      `💸 <b>درخواست برداشت جدید از کیف پول</b>\n` +
      `کاربر: <b>${this.escapeHtml(wr.user?.fullName || wr.accountHolder)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(wr.user?.phone)}</code>\n` +
      `مبلغ: <b>${Number(wr.amountToman).toLocaleString('fa-IR')} تومان</b>\n` +
      `صاحب حساب: ${this.escapeHtml(wr.accountHolder)}\n` +
      `شبا: <code>${this.escapeHtml(wr.iban)}</code>`;

    await this.notifyAdmins(msg);
  }

  async notifyNewUser(user: { fullName: string; phone: string }) {
    const cfg = await this.getBotConfig();
    if (!cfg.notifyOnNewUser) return;

    const msg =
      `👤 <b>کاربر جدید در سایت ثبت‌نام کرد</b>\n` +
      `نام: <b>${this.escapeHtml(user.fullName)}</b>\n` +
      `موبایل: <code>${this.escapeHtml(user.phone)}</code>`;

    await this.notifyAdmins(msg);
  }

  async notifyOrderStatusChange(
    orderNumber: string,
    status: OrderStatus,
    trackingCode?: string | null,
    customerChatId?: string | null,
  ) {
    if (!customerChatId) return;
    const labels: Record<OrderStatus, string> = {
      PENDING_PAYMENT: 'در انتظار پرداخت',
      AWAITING_RECEIPT_REVIEW: 'در انتظار بررسی فیش',
      PAID: 'پرداخت تأیید شد',
      PREPARING: 'در حال آماده‌سازی و بسته‌بندی',
      SHIPPED: 'تحویل به باربری / ارسال شد',
      DELIVERED: 'تحویل داده شد',
      CANCELLED: 'لغو شد',
      REFUNDED: 'بازگشت وجه انجام شد',
    };
    const msg =
      `📦 <b>به‌روزرسانی وضعیت سفارش ${orderNumber}</b>\n` +
      `وضعیت جدید: <b>${labels[status]}</b>` +
      (trackingCode ? `\nشماره بارنامه / رهگیری: <code>${trackingCode}</code>` : '');
    await this.sendMessage(customerChatId, msg);
  }

  async handleWebhookUpdate(update: TelegramUpdate) {
    const msg = update.message;
    if (!msg?.text) return { ok: true };
    const chatId = String(msg.chat.id);
    const text = msg.text.trim();
    const cfg = await this.getBotConfig();

    if (text === '/start') {
      await this.sendMessage(
        chatId,
        `🚛 <b>به ربات رسمی اسکانیاچی خوش آمدید!</b>\n\n` +
          `شناسه‌ی چت شما (Chat ID): <code>${chatId}</code>\n` +
          `برای استعلام قیمت لحظه‌ای و موجودی، <b>نام قطعه</b> یا <b>شماره فنی (Part Number)</b> را ارسال کنید.\n\n` +
          `دستورات سریع:\n/rates — نرخ لحظه‌ای دلار\n/stats — آمار امروز (ویژه مدیر)`,
      );
      return { ok: true };
    }

    if (text === '/rates') {
      const rates = await this.prisma.exchangeRate.findMany();
      const usd = Number(rates.find((r) => r.currency === 'USD')?.rateToman ?? 68500);
      await this.sendMessage(
        chatId,
        `💱 <b>نرخ لحظه‌ای دلار در اسکانیاچی:</b>\n• دلار آمریکا: <b>${usd.toLocaleString('fa-IR')} تومان</b>`,
      );
      return { ok: true };
    }

    if (text === '/stats') {
      const adminIds = this.parseChatIds(cfg.adminChatIds);
      const isAdmin =
        adminIds.includes(chatId) ||
        Boolean(
          await this.prisma.user.findFirst({
            where: { telegramChatId: chatId, role: { in: [UserRole.ADMIN, UserRole.STAFF] } },
          }),
        );
      if (!isAdmin) {
        await this.sendMessage(chatId, '⛔ این دستور صرفاً مخصوص مدیران اسکانیاچی است.');
        return { ok: true };
      }
      const [ordersCount, receiptCount, missingCount, lowStockCount] = await Promise.all([
        this.prisma.order.count({ where: { createdAt: { gte: new Date(Date.now() - 86400000) } } }),
        this.prisma.order.count({ where: { status: OrderStatus.AWAITING_RECEIPT_REVIEW } }),
        this.prisma.missingPartRequest.count({ where: { status: 'NEW' } }),
        this.prisma.product.count({ where: { isActive: true, stockQty: { lte: 2 }, deletedAt: null } }),
      ]);
      await this.sendMessage(
        chatId,
        `📊 <b>گزارش ۲۴ ساعته‌ی اسکانیاچی</b>\n• سفارش‌های جدید: <b>${ordersCount}</b>\n• رسیدهای در انتظار تأیید: <b>${receiptCount}</b>\n• درخواست قطعه‌ی ناموجود: <b>${missingCount}</b>\n• قطعات رو به اتمام: <b>${lowStockCount}</b>`,
      );
      return { ok: true };
    }

    const [products, rates] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          isActive: true,
          deletedAt: null,
          OR: [
            { partNumber: { contains: text, mode: 'insensitive' } },
            { titleFa: { contains: text, mode: 'insensitive' } },
          ],
        },
        take: 4,
      }),
      this.prisma.exchangeRate.findMany(),
    ]);

    if (products.length === 0) {
      await this.sendMessage(
        chatId,
        `🔎 قطعه‌ای با عبارت «${this.escapeHtml(text)}» پیدا نشد.\nمی‌توانید درخواست خود را در سایت ثبت کنید یا با شماره‌ی 09153441442 تماس بگیرید.`,
      );
      return { ok: true };
    }

    const fx = {
      USD: Number(rates.find((r) => r.currency === 'USD')?.rateToman ?? 68500),
      IQD: Number(rates.find((r) => r.currency === 'IQD')?.rateToman ?? 52),
    };
    const reply = products
      .map(
        (p) =>
          `🔧 <b>${this.escapeHtml(p.titleFa)}</b>\n` +
          `کد فنی: <code>${this.escapeHtml(p.partNumber)}</code> | موجودی: ${p.stockQty > 0 ? `${p.stockQty} عدد` : 'ناموجود'}\n` +
          `قیمت: <b>${formatMoney(Number(p.priceToman), 'IRT', fx)}</b> (${formatMoney(Number(p.priceToman), 'USD', fx)})`,
      )
      .join('\n\n');

    await this.sendMessage(chatId, reply);
    return { ok: true };
  }
}
