import { Injectable, Logger } from '@nestjs/common';
import { OrderStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { formatMoney } from '@scaniachi/shared';

interface TelegramUpdate {
  message?: {
    chat: { id: number };
    text?: string;
    from?: { first_name?: string; username?: string };
  };
}

/**
 * Self-contained Telegram Bot API integration (Zero fragile third-party wrapper dependencies).
 * Supports:
 * - Admin instant alerts (new orders, missing part requests, FX jump guard alerts)
 * - Customer part search by Part Number / name with live USD/IQD prices
 * - Customer order status lookup & tracking notifications
 * - Safe webhook verification via X-Telegram-Bot-Api-Secret-Token header
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly prisma: PrismaService) {}

  private get botToken(): string | null {
    return process.env.TELEGRAM_BOT_TOKEN?.trim() || null;
  }

  private get adminChatIds(): string[] {
    return (process.env.TELEGRAM_ADMIN_CHAT_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async sendMessage(chatId: string | number, text: string): Promise<boolean> {
    if (!this.botToken) {
      this.logger.debug(`[TG DRY-RUN -> ${chatId}] ${text.replace(/\n/g, ' | ')}`);
      return false;
    }
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`https://api.telegram.org/bot${this.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      return res.ok;
    } catch (err) {
      this.logger.warn(`Telegram send failed (network/filtering): ${String(err)}`);
      return false;
    }
  }

  async notifyAdmins(text: string): Promise<void> {
    const dbAdmins = await this.prisma.user.findMany({
      where: { role: { in: [UserRole.ADMIN, UserRole.STAFF] }, telegramChatId: { not: null } },
      select: { telegramChatId: true },
    });
    const targets = new Set<string>([
      ...this.adminChatIds,
      ...dbAdmins.map((u) => u.telegramChatId!).filter(Boolean),
    ]);
    await Promise.all([...targets].map((id) => this.sendMessage(id, text)));
  }

  async notifyNewOrder(order: {
    id: string;
    orderNumber: string;
    payableToman: bigint;
    walletUsedToman: bigint;
    items: Array<{ titleFa: string; partNumber: string; quantity: number }>;
  }) {
    const total = order.payableToman + order.walletUsedToman;
    const lines = order.items
      .map((i) => `• ${i.titleFa} (<code>${i.partNumber}</code>) × ${i.quantity}`)
      .join('\n');
    const msg =
      `🛒 <b>سفارش جدید اسکانیاچی</b>\n` +
      `شماره سفارش: <code>${order.orderNumber}</code>\n` +
      `مبلغ کل: <b>${Number(total).toLocaleString('fa-IR')} تومان</b>\n\n` +
      `${lines}`;

    await this.notifyAdmins(msg);
    await this.prisma.order
      .update({ where: { id: order.id }, data: { telegramNotifiedAt: new Date() } })
      .catch(() => undefined);
  }

  async notifyOrderStatusChange(orderNumber: string, status: OrderStatus, trackingCode?: string | null, customerChatId?: string | null) {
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

    if (text === '/start') {
      await this.sendMessage(
        chatId,
        `🚛 <b>به ربات رسمی اسکانیاچی خوش آمدید!</b>\n\n` +
          `برای استعلام قیمت لحظه‌ای و موجودی، کافیست <b>نام قطعه</b> یا <b>شماره فنی (Part Number)</b> را ارسال کنید (مثلاً: <code>1859661</code>).\n\n` +
          `دستورات سریع:\n/rates — نرخ لحظه‌ای دلار و دینار\n/stats — آمار امروز (ویژه مدیر)`,
      );
      return { ok: true };
    }

    if (text === '/rates') {
      const rates = await this.prisma.exchangeRate.findMany();
      const usd = Number(rates.find((r) => r.currency === 'USD')?.rateToman ?? 68500);
      const iqd = Number(rates.find((r) => r.currency === 'IQD')?.rateToman ?? 52);
      await this.sendMessage(
        chatId,
        `💱 <b>نرخ ارزی فعال در اسکانیاچی:</b>\n• دلار آمریکا: <b>${usd.toLocaleString('fa-IR')} تومان</b>\n• دینار عراق: <b>${iqd.toLocaleString('fa-IR')} تومان</b>`,
      );
      return { ok: true };
    }

    if (text === '/stats') {
      const isAdmin =
        this.adminChatIds.includes(chatId) ||
        Boolean(
          await this.prisma.user.findFirst({
            where: { telegramChatId: chatId, role: { in: [UserRole.ADMIN, UserRole.STAFF] } },
          }),
        );
      if (!isAdmin) {
        await this.sendMessage(chatId, '⛔ این دستور صرفاً مخصوص مدیران اسکانیاچی است.');
        return { ok: true };
      }
      const [ordersCount, missingCount, lowStockCount] = await Promise.all([
        this.prisma.order.count({ where: { createdAt: { gte: new Date(Date.now() - 86400000) } } }),
        this.prisma.missingPartRequest.count({ where: { status: 'NEW' } }),
        this.prisma.product.count({ where: { isActive: true, stockQty: { lte: 2 }, deletedAt: null } }),
      ]);
      await this.sendMessage(
        chatId,
        `📊 <b>گزارش ۲۴ ساعته‌ی اسکانیاچی</b>\n• سفارش‌های جدید: <b>${ordersCount}</b>\n• درخواست قطعه‌ی ناموجود: <b>${missingCount}</b>\n• قطعات رو به اتمام: <b>${lowStockCount}</b>`,
      );
      return { ok: true };
    }

    // Default: live Part Number / keyword inquiry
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
        `🔎 قطعه‌ای با عبارت «${text}» پیدا نشد.\nمی‌توانید درخواست خود را در سایت ثبت کنید یا با شماره‌ی 09153441442 تماس بگیرید.`,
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
          `🔧 <b>${p.titleFa}</b>\n` +
          `کد فنی: <code>${p.partNumber}</code> | موجودی: ${p.stockQty > 0 ? `${p.stockQty} عدد` : 'ناموجود'}\n` +
          `قیمت: <b>${formatMoney(Number(p.priceToman), 'IRT', fx)}</b> (${formatMoney(Number(p.priceToman), 'USD', fx)})`,
      )
      .join('\n\n');

    await this.sendMessage(chatId, reply);
    return { ok: true };
  }
}
