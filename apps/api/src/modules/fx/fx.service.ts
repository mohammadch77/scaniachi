import { BadRequestException, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CurrencyCode, Prisma } from '@prisma/client';
import { normalizeDigits } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { DEFAULT_SITE_SETTINGS } from '../cms/default-settings';
import { UpdateFxGuardDto, UpdateFxRateDto } from './fx.dto';

export interface FxSourceConfig {
  enabled: boolean;
  sourceUrl: string;
  sourceName: string;
  unit: 'TOMAN' | 'RIAL';
  customRegex: string;
  intervalMinutes: number;
}

@Injectable()
export class FxService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(FxService.name);
  private timer: NodeJS.Timeout | null = null;
  private isSyncing = false;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const cfg = await this.getFxConfig();
    this.schedulePolling(cfg.intervalMinutes);
    if (cfg.enabled) {
      setTimeout(() => {
        this.syncFromExternalSource(false).catch((err) =>
          this.logger.warn(`Initial FX sync warning: ${String(err)}`),
        );
      }, 6000);
    }
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private schedulePolling(intervalMinutes: number) {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    const mins = Math.max(5, Math.min(1440, Number(intervalMinutes) || 60));
    this.timer = setInterval(() => {
      this.syncFromExternalSource(false).catch((err) =>
        this.logger.warn(`Scheduled FX sync warning: ${String(err)}`),
      );
    }, mins * 60 * 1000);
    this.logger.log(`FX auto-sync scheduled every ${mins} min.`);
  }

  async getFxConfig(): Promise<FxSourceConfig> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'fxConfig' } });
    const val = (row?.value && typeof row.value === 'object' ? row.value : {}) as Partial<FxSourceConfig>;
    return {
      ...DEFAULT_SITE_SETTINGS.fxConfig,
      ...val,
    };
  }

  async saveFxConfig(adminId: string, cfg: Partial<FxSourceConfig>) {
    const current = await this.getFxConfig();
    const next: FxSourceConfig = {
      enabled: cfg.enabled ?? current.enabled,
      sourceUrl: (cfg.sourceUrl ?? current.sourceUrl).trim(),
      sourceName: (cfg.sourceName ?? current.sourceName).trim() || this.extractHost(cfg.sourceUrl ?? current.sourceUrl),
      unit: cfg.unit === 'RIAL' ? 'RIAL' : 'TOMAN',
      customRegex: (cfg.customRegex ?? current.customRegex).trim(),
      intervalMinutes: Math.max(5, Math.min(1440, Number(cfg.intervalMinutes ?? current.intervalMinutes) || 60)),
    };

    this.validateExternalUrl(next.sourceUrl);

    await this.prisma.siteSetting.upsert({
      where: { key: 'fxConfig' },
      update: { value: next as unknown as Prisma.InputJsonValue },
      create: { key: 'fxConfig', value: next as unknown as Prisma.InputJsonValue },
    });

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'FX_CONFIG_UPDATE',
        entityType: 'SiteSetting',
        entityId: 'fxConfig',
        afterJson: next as unknown as Prisma.InputJsonValue,
      },
    });

    this.schedulePolling(next.intervalMinutes);
    return next;
  }

  private extractHost(rawUrl: string): string {
    try {
      return new URL(rawUrl).hostname.replace(/^www\./, '');
    } catch {
      return 'custom-source';
    }
  }

  private validateExternalUrl(rawUrl: string) {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new BadRequestException('آدرس سایت مرجع قیمت دلار نامعتبر است (باید با https:// یا http:// شروع شود).');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new BadRequestException('فقط پروتکل‌های http و https برای سایت مرجع مجاز است.');
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      throw new BadRequestException('آدرس داخلی یا لوکال برای دریافت نرخ ارز مجاز نیست.');
    }
  }

  private roundPriceToman(raw: number): bigint {
    if (raw <= 0 || !Number.isFinite(raw)) return BigInt(0);
    return BigInt(Math.round(raw / 10000) * 10000);
  }

  async getRates() {
    const [rows, config] = await Promise.all([
      this.prisma.exchangeRate.findMany({ orderBy: { currency: 'asc' } }),
      this.getFxConfig(),
    ]);
    const usdRow = rows.find((r) => r.currency === CurrencyCode.USD);
    return {
      rates: rows,
      config,
      snapshot: {
        USD: Number(usdRow?.rateToman ?? 68500),
        IQD: Number(rows.find((r) => r.currency === CurrencyCode.IQD)?.rateToman ?? 52),
        source: usdRow?.source ?? config.sourceName,
        updatedAt: usdRow?.updatedAt ?? new Date(),
      },
    };
  }

  async getLogs(limit = 50) {
    return this.prisma.exchangeRateLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: Math.min(200, Math.max(1, limit)),
    });
  }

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

      const linkedProducts = await tx.product.findMany({
        where: { pricingCurrency: params.currency, deletedAt: null },
        select: { id: true, basePriceAmount: true, profitMarginPct: true, partnerPriceToman: true, priceToman: true },
      });

      for (const p of linkedProducts) {
        const base = Number(p.basePriceAmount);
        const margin = 1 + Number(p.profitMarginPct) / 100;
        const newPriceToman = this.roundPriceToman(base * params.newRate * margin);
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

  private parseNumberFromStr(raw: string): number | undefined {
    const cleaned = normalizeDigits(raw).replace(/[^\d]/g, '');
    if (!cleaned) return undefined;
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < 10000 || num > 50000000) return undefined;
    return num;
  }

  /**
   * Universal FX fetcher: supports Alanchand, TGJU, Bonbast, JSON APIs, or ANY custom URL + optional regex!
   */
  async testExternalSource(params: {
    sourceUrl: string;
    unit?: 'TOMAN' | 'RIAL';
    customRegex?: string;
  }): Promise<{
    ok: boolean;
    sourceHost: string;
    rawValue?: number;
    rateToman?: number;
    unit: 'TOMAN' | 'RIAL';
    matchedBy?: string;
    error?: string;
  }> {
    const url = params.sourceUrl.trim();
    const unit: 'TOMAN' | 'RIAL' = params.unit === 'RIAL' ? 'RIAL' : 'TOMAN';
    this.validateExternalUrl(url);
    const sourceHost = this.extractHost(url);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'fa-IR,fa;q=0.9,en;q=0.8',
          Accept: 'text/html,application/json,*/*;q=0.8',
        },
      });
      clearTimeout(timeout);
      if (!res.ok) {
        return { ok: false, sourceHost, unit, error: `سایت مرجع پاسخ HTTP ${res.status} برگرداند.` };
      }

      const contentType = res.headers.get('content-type') || '';
      const body = await res.text();
      let rawValue: number | undefined;
      let matchedBy = '';

      // 1. Custom Admin Regex takes top priority
      if (params.customRegex?.trim()) {
        try {
          const re = new RegExp(params.customRegex.trim(), 'i');
          const m = body.match(re);
          const candidate = m?.[1] || m?.[0];
          if (candidate) {
            rawValue = this.parseNumberFromStr(candidate);
            matchedBy = 'custom-regex';
          }
        } catch {
          return { ok: false, sourceHost, unit, error: 'الگوی Regex واردشده معتبر نیست.' };
        }
      }

      // 2. JSON API auto-extraction
      if (!rawValue && (contentType.includes('application/json') || body.trim().startsWith('{'))) {
        try {
          const json = JSON.parse(body) as Record<string, unknown>;
          const candidates = [
            json.USD,
            json.usd,
            json.usd_sell,
            json.price,
            json.rate,
            (json.usd as Record<string, unknown> | undefined)?.value,
            (json.data as Record<string, unknown> | undefined)?.USD,
            (json.data as Record<string, unknown> | undefined)?.usd,
            (json.usd_sell as Record<string, unknown> | undefined)?.value,
          ];
          for (const c of candidates) {
            if (typeof c === 'number' || typeof c === 'string') {
              const num = this.parseNumberFromStr(String(c));
              if (num) {
                rawValue = num;
                matchedBy = 'json-auto';
                break;
              }
            }
          }
        } catch {
          // Not valid JSON, continue HTML parsing
        }
      }

      // 3. Smart Built-in Iranian FX Extractors (Alanchand, TGJU, Bonbast, Generic)
      if (!rawValue) {
        const patterns: Array<{ name: string; re: RegExp }> = [
          { name: 'alanchand-live', re: /data-live="c\.usd"[^>]*>\s*([۰-۹0-9,٬]+)\s*</i },
          { name: 'tgju-last-trade', re: /data-col="info\.last_trade\.PDrCotVal"[^>]*>\s*([۰-۹0-9,٬]+)\s*</i },
          { name: 'tgju-json-price', re: /"price_dollar_rl"[^}]{0,250}"p"\s*:\s*"([0-9,]+)"/i },
          { name: 'bonbast-usd', re: /id=["']usd1["'][^>]*>\s*([۰-۹0-9,٬]+)\s*</i },
          { name: 'meta-usd-toman', re: /دلار[^0-9۰-۹]{0,70}([۰-۹0-9,٬]{5,9})\s*(?:تومان|ریال)/i },
          { name: 'generic-usd-price', re: /(?:usd|دلار)[^0-9۰-۹]{0,120}([۰-۹0-9]{2,3}[,٬][۰-۹0-9]{3}(?:[,٬][۰-۹0-9]{3})?)/i },
        ];
        for (const p of patterns) {
          const m = body.match(p.re);
          if (m?.[1]) {
            const num = this.parseNumberFromStr(m[1]);
            if (num) {
              rawValue = num;
              matchedBy = p.name;
              break;
            }
          }
        }
      }

      if (!rawValue) {
        return {
          ok: false,
          sourceHost,
          unit,
          error: 'قیمت دلار در صفحه‌ی این سایت شناسایی نشد. می‌توانید از سایت‌های alanchand.com یا tgju.org استفاده کنید یا الگوی Regex اختصاصی بدهید.',
        };
      }

      const rateToman = unit === 'RIAL' ? Math.round(rawValue / 10) : rawValue;
      return {
        ok: true,
        sourceHost,
        rawValue,
        rateToman,
        unit,
        matchedBy,
      };
    } catch (err) {
      return {
        ok: false,
        sourceHost,
        unit,
        error: `خطا در اتصال به سایت مرجع: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  /**
   * Pulls live USD-to-Toman rate from Admin-configured reference website (defaults to alanchand.com).
   */
  async syncFromExternalSource(force = false) {
    if (this.isSyncing) return { skipped: true, reason: 'همگام‌سازی در حال اجراست.' };
    this.isSyncing = true;
    try {
      const cfg = await this.getFxConfig();
      if (!cfg.enabled && !force) {
        return { skipped: true, reason: 'همگام‌سازی خودکار دلار در تنظیمات غیرفعال است.' };
      }

      const tested = await this.testExternalSource({
        sourceUrl: cfg.sourceUrl,
        unit: cfg.unit,
        customRegex: cfg.customRegex,
      });

      if (!tested.ok || !tested.rateToman) {
        return {
          skipped: true,
          source: cfg.sourceName || tested.sourceHost,
          reason: tested.error || 'نرخ دلار از سایت مرجع دریافت نشد.',
        };
      }

      const sourceName = cfg.sourceName || tested.sourceHost;
      const existing = await this.prisma.exchangeRate.findUnique({
        where: { currency: CurrencyCode.USD },
      });
      const shouldForce = force || existing?.source === 'manual-seed' || existing?.source !== sourceName;

      const usdRes = await this.applyRateUpdate({
        currency: CurrencyCode.USD,
        newRate: tested.rateToman,
        source: sourceName,
        isAutomated: !force,
        force: shouldForce,
      });

      this.logger.log(`USD synced from ${sourceName} (${tested.matchedBy}): ${tested.rateToman} Toman`);
      return {
        synced: true,
        source: sourceName,
        matchedBy: tested.matchedBy,
        rawValue: tested.rawValue,
        usdRateToman: tested.rateToman,
        results: { USD: usdRes },
      };
    } finally {
      this.isSyncing = false;
    }
  }
}
