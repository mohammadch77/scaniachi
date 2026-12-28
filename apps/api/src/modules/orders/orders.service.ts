import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  CurrencyCode,
  DiscountType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
  WalletTxType,
} from '@prisma/client';
import * as crypto from 'crypto';
import { normalizeIranPhone } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload } from '../../common/guards/auth.guards';
import { WalletService } from '../wallet/wallet.service';
import { TelegramService } from '../telegram/telegram.service';
import { SmsService } from '../sms/sms.service';
import { DEFAULT_SITE_SETTINGS } from '../cms/default-settings';
import { CreateOrderDto } from './orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wallet: WalletService,
    private readonly telegram: TelegramService,
    private readonly sms: SmsService,
  ) {}

  private signReceiptToken(orderId: string, orderNumber: string): string {
    const secret = process.env.JWT_ACCESS_SECRET || 'scaniachi_receipt_secret';
    return crypto.createHmac('sha256', secret).update(`${orderId}:${orderNumber}`).digest('hex');
  }

  async listShippingMethods() {
    return this.prisma.shippingMethod.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async validateCoupon(rawCode: string, subtotalToman: bigint) {
    const code = rawCode.trim().toUpperCase();
    const now = new Date();
    const coupon = await this.prisma.discountCoupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) throw new BadRequestException('کد تخفیف نامعتبر است.');
    if (coupon.startsAt && coupon.startsAt > now) throw new BadRequestException('زمان شروع کد تخفیف نرسیده است.');
    if (coupon.expiresAt && coupon.expiresAt < now) throw new BadRequestException('مهلت کد تخفیف به پایان رسیده است.');
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException('ظرفیت مصرف این کد تخفیف تکمیل شده است.');
    }
    if (coupon.minOrderToman !== null && subtotalToman < coupon.minOrderToman) {
      throw new BadRequestException('مبلغ سبد خرید کمتر از حداقل مجاز این کد تخفیف است.');
    }

    let discountToman = BigInt(0);
    if (coupon.type === DiscountType.PERCENTAGE) {
      discountToman = (subtotalToman * coupon.value) / BigInt(100);
      if (coupon.maxDiscountToman !== null && discountToman > coupon.maxDiscountToman) {
        discountToman = coupon.maxDiscountToman;
      }
    } else {
      discountToman = coupon.value > subtotalToman ? subtotalToman : coupon.value;
    }

    return { coupon, discountToman };
  }

  /**
   * Security-critical atomic checkout:
   * - Never trusts client prices
   * - Atomically decrements stock with `gte: qty` guard against race conditions
   * - Freezes unit prices, FX rates, and address snapshot for invoice integrity
   */
  async checkout(user: AuthUserPayload | undefined, dto: CreateOrderDto) {
    const usePartnerPrice = Boolean(
      user && (user.role === UserRole.ADMIN || (user.role === UserRole.PARTNER && user.isPartnerApproved)),
    );

    const shippingSettingRow = await this.prisma.siteSetting.findUnique({ where: { key: 'shippingConfig' } });
    const shippingCfg = {
      ...DEFAULT_SITE_SETTINGS.shippingConfig,
      ...((shippingSettingRow?.value && typeof shippingSettingRow.value === 'object'
        ? shippingSettingRow.value
        : {}) as Partial<typeof DEFAULT_SITE_SETTINGS.shippingConfig>),
    };

    const result = await this.prisma.$transaction(async (tx) => {
      // Resolve customer user seamlessly (either logged-in user OR automatic guest record by mobile number)
      let resolvedUserId = user?.sub;
      const cleanPhone = normalizeIranPhone(dto.address.recipientPhone);
      if (!resolvedUserId) {
        if (!/^09\d{9}$/.test(cleanPhone)) {
          throw new BadRequestException('لطفاً شماره موبایل معتبر ۱۱ رقمی وارد کنید.');
        }
        let guestUser = await tx.user.findUnique({ where: { phone: cleanPhone } });
        if (!guestUser) {
          guestUser = await tx.user.create({
            data: {
              phone: cleanPhone,
              fullName: dto.address.recipientName.trim() || `مشتری ${cleanPhone.slice(-4)}`,
              role: UserRole.CUSTOMER,
            },
          });
        }
        resolvedUserId = guestUser.id;
      }

      const shippingMethod = await tx.shippingMethod.findFirst({
        where: { code: dto.shippingMethodCode, isActive: true },
      });
      if (!shippingMethod) throw new NotFoundException('روش ارسال انتخاب‌شده معتبر نیست.');

      const productIds = dto.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true, deletedAt: null },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      let subtotalToman = BigInt(0);
      const preparedItems: Array<{
        productId: string;
        partNumber: string;
        titleFa: string;
        unitPriceToman: bigint;
        quantity: number;
        totalToman: bigint;
      }> = [];

      for (const reqItem of dto.items) {
        const product = productMap.get(reqItem.productId);
        if (!product) {
          throw new BadRequestException('یکی از قطعات انتخاب‌شده در فروشگاه موجود نیست.');
        }
        // Atomic conditional stock decrement prevents overselling under concurrency
        const updated = await tx.product.updateMany({
          where: { id: product.id, stockQty: { gte: reqItem.quantity } },
          data: { stockQty: { decrement: reqItem.quantity }, soldCount: { increment: reqItem.quantity } },
        });
        if (updated.count === 0) {
          throw new BadRequestException(`موجودی انبار برای قطعه «${product.titleFa}» کافی نیست.`);
        }

        const unitPriceToman =
          usePartnerPrice && product.partnerPriceToman ? product.partnerPriceToman : product.priceToman;
        const totalToman = unitPriceToman * BigInt(reqItem.quantity);
        subtotalToman += totalToman;

        preparedItems.push({
          productId: product.id,
          partNumber: product.partNumber,
          titleFa: product.titleFa,
          unitPriceToman,
          quantity: reqItem.quantity,
          totalToman,
        });
      }

      let couponId: string | null = null;
      let discountToman = BigInt(0);
      if (dto.couponCode) {
        const { coupon, discountToman: disc } = await this.validateCoupon(dto.couponCode, subtotalToman);
        couponId = coupon.id;
        discountToman = disc;
        await tx.discountCoupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }

      let shippingCostToman = BigInt(0);
      if (shippingMethod.code === 'barbary') {
        shippingCostToman = BigInt(Math.max(0, Number(shippingCfg.barbaryCostToman) || 0));
      } else if (!shippingMethod.isFreightCollect && shippingMethod.baseCostToman > BigInt(0)) {
        shippingCostToman = shippingMethod.baseCostToman;
      }
      if (shippingMethod.freeAboveToman !== null && subtotalToman >= shippingMethod.freeAboveToman) {
        shippingCostToman = BigInt(0);
      }

      const totalOrderToman = subtotalToman - discountToman + shippingCostToman;

      let walletUsedToman = BigInt(0);
      if (user && dto.paymentMethod === PaymentMethod.WALLET) {
        walletUsedToman = totalOrderToman;
      } else if (user && dto.paymentMethod === PaymentMethod.HYBRID && dto.walletUseAmountToman) {
        const reqWallet = BigInt(dto.walletUseAmountToman);
        walletUsedToman = reqWallet > totalOrderToman ? totalOrderToman : reqWallet;
      }

      const payableToman = totalOrderToman - walletUsedToman;
      const isFullyPaidByWallet = payableToman === BigInt(0) && walletUsedToman > BigInt(0);

      const fxRates = await tx.exchangeRate.findMany();
      const orderNumber = `SC-${Date.now().toString().slice(-6)}${crypto.randomInt(10, 99)}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: resolvedUserId,
          shippingMethodId: shippingMethod.id,
          couponId,
          status: isFullyPaidByWallet
            ? OrderStatus.PAID
            : dto.paymentMethod === PaymentMethod.BANK_TRANSFER
              ? OrderStatus.AWAITING_RECEIPT_REVIEW
              : OrderStatus.PENDING_PAYMENT,
          paymentMethod: dto.paymentMethod,
          subtotalToman,
          discountToman,
          shippingCostToman,
          walletUsedToman,
          payableToman,
          displayCurrency: dto.displayCurrency ?? CurrencyCode.IRT,
          fxRateSnapshotJson: fxRates.map((r) => ({ currency: r.currency, rateToman: Number(r.rateToman) })),
          addressSnapshotJson: { ...dto.address, recipientPhone: cleanPhone },
          customerNote: dto.customerNote?.trim() || null,
          paidAt: isFullyPaidByWallet ? new Date() : null,
          items: { create: preparedItems },
        },
        include: {
          items: true,
          shippingMethod: true,
          user: { select: { fullName: true, phone: true } },
        },
      });

      // Atomic immutable ledger debit when using Wallet or Hybrid checkout
      if (walletUsedToman > BigInt(0)) {
        await this.wallet.appendEntryInTx(tx, {
          userId: resolvedUserId,
          txType: WalletTxType.ORDER_PAYMENT,
          amountToman: -walletUsedToman,
          reason: `پرداخت سفارش ${orderNumber}`,
          idempotencyKey: `order-pay:${order.id}`,
          referenceOrderId: order.id,
          allowPartnerCredit: true,
        });
      }

      // Award loyalty points automatically if paid immediately via wallet (1 point per 1,000,000 Toman)
      if (isFullyPaidByWallet) {
        const earnedPoints = Number(totalOrderToman / BigInt(1000000));
        if (earnedPoints > 0) {
          await tx.user.update({
            where: { id: resolvedUserId },
            data: { loyaltyPoints: { increment: earnedPoints } },
          });
        }
      }

      const authority = payableToman > BigInt(0) ? `AUTH-${crypto.randomBytes(12).toString('hex')}` : null;
      if (authority) {
        await tx.paymentTransaction.create({
          data: {
            orderId: order.id,
            userId: resolvedUserId,
            gateway:
              dto.paymentMethod === PaymentMethod.BANK_TRANSFER
                ? 'card-to-card'
                : process.env.PAYMENT_GATEWAY || 'sandbox',
            authority,
            amountToman: payableToman,
            status: PaymentStatus.INITIATED,
          },
        });
      }

      const receiptToken = this.signReceiptToken(order.id, order.orderNumber);

      return {
        order,
        receiptToken,
        payment: {
          authority,
          paidByWallet: isFullyPaidByWallet,
          gateway: process.env.PAYMENT_GATEWAY || 'sandbox',
          redirectUrl:
            !authority || dto.paymentMethod === PaymentMethod.BANK_TRANSFER
              ? null
              : `/checkout/payment?order=${order.orderNumber}&authority=${authority}`,
        },
      };
    });

    // Fire-and-forget Telegram alert to Admin + Transactional SMS to Customer
    this.telegram.notifyNewOrder(result.order).catch(() => undefined);
    const customerPhone = normalizeIranPhone(dto.address.recipientPhone || result.order.user?.phone || '');
    if (customerPhone) {
      const totalStr = Number(result.order.payableToman + result.order.walletUsedToman).toLocaleString('fa-IR');
      this.sms
        .sendTransactional(
          customerPhone,
          `اسکانیاچی: سفارش شما با شماره ${result.order.orderNumber} به مبلغ ${totalStr} تومان ثبت شد. پشتیبانی: 09153441442`,
        )
        .catch(() => undefined);
    }
    return result;
  }

  async submitCardToCardReceipt(
    userId: string | undefined,
    orderId: string,
    body: { receiptImageUrl: string; refCode?: string; receiptToken?: string },
  ) {
    if (!body.receiptImageUrl?.trim()) {
      throw new BadRequestException('تصویر رسید کارت‌به‌کارت الزامی است.');
    }
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { fullName: true, phone: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!order) throw new NotFoundException('سفارش مورد نظر یافت نشد.');

    // Verify ownership via EITHER authenticated session OR signed guest receiptToken
    const expectedToken = this.signReceiptToken(order.id, order.orderNumber);
    const hasValidToken = Boolean(body.receiptToken && body.receiptToken === expectedToken);
    if (!hasValidToken && (!userId || order.userId !== userId)) {
      throw new BadRequestException('دسترسی به ثبت رسید این سفارش معتبر نیست.');
    }

    const latestPayment = order.payments[0];
    if (latestPayment) {
      await this.prisma.paymentTransaction.update({
        where: { id: latestPayment.id },
        data: {
          gateway: 'card-to-card',
          receiptImageUrl: body.receiptImageUrl.trim(),
          refId: body.refCode?.trim() || latestPayment.refId,
          status: PaymentStatus.INITIATED,
        },
      });
    } else {
      await this.prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          userId: order.userId,
          gateway: 'card-to-card',
          authority: `C2C-${crypto.randomBytes(10).toString('hex')}`,
          amountToman: order.payableToman,
          receiptImageUrl: body.receiptImageUrl.trim(),
          refId: body.refCode?.trim() || null,
          status: PaymentStatus.INITIATED,
        },
      });
    }

    const updated = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.AWAITING_RECEIPT_REVIEW,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
      },
    });

    const addr = (order.addressSnapshotJson || {}) as Record<string, string>;
    const itemsSummary = order.items.map((i) => `${i.titleFa} ×${i.quantity}`).join('، ');
    this.telegram
      .notifyPaymentReceipt({
        orderNumber: order.orderNumber,
        customerName: addr.recipientName || order.user.fullName,
        phone: addr.recipientPhone || order.user.phone,
        amountToman: order.payableToman,
        receiptImageUrl: body.receiptImageUrl.trim(),
        refCode: body.refCode?.trim() || null,
        itemsSummary,
      })
      .catch(() => undefined);

    return {
      ok: true,
      orderId: updated.id,
      orderNumber: updated.orderNumber,
      status: updated.status,
      message: 'رسید پرداخت کارت‌به‌کارت با موفقیت ثبت شد و برای تأیید به مدیریت ارسال گردید.',
    };
  }

  async myOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        items: true,
        shippingMethod: { select: { titleFa: true, isFreightCollect: true } },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, gateway: true, status: true, receiptImageUrl: true, refId: true },
        },
      },
    });
  }
}
