import { BadRequestException, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CurrencyCode } from '@prisma/client';
import { normalizeDigits } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { UpdateFxGuardDto, UpdateFxRateDto } from './fx.dto';

@Injectable()
export class FxService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(FxService.name);
  private timer: NodeJS.Timeout | null = null;
  private isSyncing = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const intervalMin = Number(process.env.FX_POLL_INTERVAL_MINUTES || 60);
    if (intervalMin > 0) {
      setTimeout(() => {
        this.syncFromExternalSource().catch((err) =>
          this.logger.warn(`Initial FX sync warning: ${String(err)}`),
        );
      }, 5000);
      this.timer = setInterval(() => {
        this.syncFromExternalSource().catch((err) =>
          this.logger.warn(`Scheduled FX sync warning: ${String(err)}`),
        );
      }, intervalMin * 60 * 1000);
      this.logger.log(`FX hourly auto-sync scheduled every ${intervalMin} min.`);
    }
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /**
   * Rounds Toman price cleanly to nearest 10,000 Toman for professional storefront display.
   */
  private roundPriceToman(raw: number): bigint {
    if (raw <= 0 || !Number.isFinite(raw)) return BigInt(0);
    return BigInt(Math.round(raw / 10000) * 10000);
  }

  async getRates() {
    const rows = await this.prisma.exchangeRate.findMany({ orderBy: { currency: 'asc' } });
    return {
      rates: rows,
      snapshot: {
        USD: Number(rows.find((r) => r.currency === CurrencyCode.USD)?.rateToman ?? 68500),
        IQD: Number(rows.find((r) => r.currency === CurrencyCode.IQD)?.rateToman ?? 52),
      },
    };
  }

  async getLogs(limit = 50) {
    return this.prisma.exchangeRateLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: Math.min(200, Math.max(1, limit)),
    });
  }

  /**
   * Applies an FX rate update with contract-mandated safety guards (Article 6):
   * - Rejects zero / negative / NaN
   * - Blocks unexpected jumps > maxJumpPct (default 15%) unless force=true
   * - Respects manual lock during automated syncs
   * - Atomically reprices all active products anchored to this currency
   */
  async applyRateUpdate(params: {
    currency: CurrencyCode;
    newRate: number;
    source: string;
    isAutomated: boolean;
    force?: boolean;
    lockManual?: boolean;
    actorUserId?: string;
  }) {
    if (params.currency === CurrencyCode.IRT) {
      throw new BadRequestException('نرخ ارز صرفاً برای دلار (USD) و دینار عراق (IQD) قابل تنظیم است.');
    }
    if (!Number.isFinite(params.newRate) || params.newRate <= 0) {
      await this.prisma.exchangeRateLog.create({
        data: {
          currency: params.currency,
          newRate: 0,
          source: params.source,
          rejected: true,
          note: 'رد خودکار: نرخ صفر یا نامعتبر دریافت شد.',
        },
      });
      throw new BadRequestException('نرخ ارز نامعتبر (صفر یا منفی) است و اعمال نشد.');
    }

    const current = await this.prisma.exchangeRate.findUnique({
      where: { currency: params.currency },
    });

    if (params.isAutomated && current?.isManualLocked) {
      return {
        applied: false,
        skipped: true,
        reason: 'قفل دستی نرخ فعال است؛ به‌روزرسانی خودکار رد شد.',
      };
    }

    const oldRate = current ? Number(current.rateToman) : null;
    const maxJumpPct = current ? Number(current.maxJumpPct) : 15;

    if (oldRate && oldRate > 0 && !params.force) {
      const jumpPct = (Math.abs(params.newRate - oldRate) / oldRate) * 100;
      if (jumpPct > maxJumpPct) {
        const note = `محافظ ایمنی فعال شد: جهش ${jumpPct.toFixed(1)}٪ بیش از سقف مجاز (${maxJumpPct}٪). قیمت قبلی حفظ شد.`;
        await this.prisma.exchangeRateLog.create({
          data: {
            currency: params.currency,
            oldRate,
            newRate: params.newRate,
            source: params.source,
            rejected: true,
            note,
          },
        });
        this.logger.warn(`[FX GUARD ALERT] ${params.currency}: ${note}`);
        return { applied: false, rejected: true, jumpPct: Number(jumpPct.toFixed(2)), note };
      }
    }

    const repricedCount = await this.prisma.$transaction(async (tx) => {
      await tx.exchangeRate.upsert({
        where: { currency: params.currency },
        update: {
          rateToman: params.newRate,
          source: params.source,
          ...(params.lockManual !== undefined ? { isManualLocked: params.lockManual } : {}),
        },
        create: {
          currency: params.currency,
          rateToman: params.newRate,
          source: params.source,
          isManualLocked: params.lockManual ?? false,
          maxJumpPct: 15,
        },
      });

      await tx.exchangeRateLog.create({
        data: {
          currency: params.currency,
          oldRate,
          newRate: params.newRate,
          source: params.source,
          rejected: false,
          note: params.force ? 'اعمال با تایید صریح مدیر (Force Override)' : 'به‌روزرسانی موفق و محاسبه مجدد قیمت‌ها',
        },
      });

      // Bulk reprice all active products linked to this currency
      const linkedProducts = await tx.product.findMany({
        where: { pricingCurrency: params.currency, deletedAt: null },
        select: { id: true, basePriceAmount: true, profitMarginPct: true, partnerPriceToman: true, priceToman: true },
      });

      for (const p of linkedProducts) {
        const base = Number(p.basePriceAmount);
        const margin = 1 + Number(p.profitMarginPct) / 100;
        const newPriceToman = this.roundPriceToman(base * params.newRate * margin);
        // Keep partner discount ratio consistent when partner price was set
        let newPartnerPrice: bigint | null = null;
        if (p.partnerPriceToman && p.priceToman > BigInt(0)) {
          const ratio = Number(p.partnerPriceToman) / Number(p.priceToman);
          newPartnerPrice = this.roundPriceToman(Number(newPriceToman) * ratio);
        }
        await tx.product.update({
          where: { id: p.id },
          data: {
            priceToman: newPriceToman,
            ...(newPartnerPrice !== null ? { partnerPriceToman: newPartnerPrice } : {}),
          },
        });
      }

      if (params.actorUserId) {
        await tx.auditLog.create({
          data: {
            actorUserId: params.actorUserId,
            action: 'FX_RATE_UPDATE',
            entityType: 'ExchangeRate',
            entityId: params.currency,
            beforeJson: { rateToman: oldRate },
            afterJson: { rateToman: params.newRate, repricedProducts: linkedProducts.length },
          },
        });
      }

      return linkedProducts.length;
    });

    return {
      applied: true,
      currency: params.currency,
      oldRate,
      newRate: params.newRate,
      repricedProducts: repricedCount,
    };
  }

  async adminUpdateRate(adminId: string, dto: UpdateFxRateDto) {
    return this.applyRateUpdate({
      currency: dto.currency,
      newRate: dto.rateToman,
      source: 'admin-manual',
      isAutomated: false,
      force: dto.force,
      lockManual: dto.lockManual,
      actorUserId: adminId,
    });
  }

  async updateGuard(adminId: string, dto: UpdateFxGuardDto) {
    const updated = await this.prisma.exchangeRate.update({
      where: { currency: dto.currency },
      data: {
        ...(dto.isManualLocked !== undefined ? { isManualLocked: dto.isManualLocked } : {}),
        ...(dto.maxJumpPct !== undefined ? { maxJumpPct: dto.maxJumpPct } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'FX_GUARD_UPDATE',
        entityType: 'ExchangeRate',
        entityId: dto.currency,
        afterJson: { isManualLocked: updated.isManualLocked, maxJumpPct: Number(updated.maxJumpPct) },
      },
    });
    return updated;
  }

  private async fetchAlanchandUsdToman(): Promise<number | undefined> {
    const urls = ['https://alanchand.com/', 'https://alanchand.com/currencies-price/usd'];
    for (const url of urls) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            'Accept-Language': 'fa-IR,fa;q=0.9,en;q=0.8',
          },
        });
        clearTimeout(timeout);
        if (!res.ok) continue;
        const html = await res.text();
        const match = html.match(/data-live="c\.usd"[^>]*>\s*([۰-۹0-9,٬]+)\s*</);
        if (match?.[1]) {
          const numeric = Number(normalizeDigits(match[1]).replace(/[^\d]/g, ''));
          if (Number.isFinite(numeric) && numeric > 10000 && numeric < 5000000) {
            return numeric;
          }
        }
      } catch (err) {
        this.logger.warn(`Alanchand fetch failed (${url}): ${String(err)}`);
      }
    }
    return undefined;
  }

  /**
   * Pulls live USD-to-Toman rate hourly directly from https://alanchand.com/ (or FX_API_URL if set).
   */
  async syncFromExternalSource(force = false) {
    if (this.isSyncing) return { skipped: true, reason: 'همگام‌سازی در حال اجراست.' };
    this.isSyncing = true;
    try {
      let usdRateToman: number | undefined;
      let sourceName = 'alanchand.com';

      const apiUrl = process.env.FX_API_URL;
      if (apiUrl) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(apiUrl, { signal: controller.signal });
        clearTimeout(timeout);
        if (!res.ok) throw new Error(`FX API HTTP ${res.status}`);
        const json = (await res.json()) as { USD?: number };
        if (typeof json.USD === 'number') {
          usdRateToman = json.USD;
          sourceName = 'external-api';
        }
      } else {
        usdRateToman = await this.fetchAlanchandUsdToman();
      }

      if (!usdRateToman) {
        return { skipped: true, reason: 'نرخ دلار از alanchand.com دریافت نشد.' };
      }

      const existing = await this.prisma.exchangeRate.findUnique({
        where: { currency: CurrencyCode.USD },
      });
      const shouldForce = force || existing?.source === 'manual-seed' || existing?.source === 'nobitex-usdt-irt';

      const usdRes = await this.applyRateUpdate({
        currency: CurrencyCode.USD,
        newRate: usdRateToman,
        source: sourceName,
        isAutomated: !force,
        force: shouldForce,
      });
      this.logger.log(`USD synced from ${sourceName}: ${usdRateToman} Toman`);
      return { synced: true, source: sourceName, usdRateToman, results: { USD: usdRes } };
    } finally {
      this.isSyncing = false;
    }
  }
}
