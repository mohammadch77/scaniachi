import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import { SmsService } from '../sms/sms.service';

/**
 * Payment Gateway Adapter supporting Zarinpal (production) & Sandbox (local dev/UAT).
 * All verification happens strictly server-side against stored `amountToman`.
 */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
    private readonly sms: SmsService,
  ) {}

  async verifyOrderPayment(authority: string, statusParam?: string) {
    const payment = await this.prisma.paymentTransaction.findUnique({
      where: { authority },
      include: {
        order: {
          include: {
            items: true,
            user: { select: { id: true, phone: true, telegramChatId: true } },
          },
        },
      },
    });

    if (!payment || !payment.order) {
      throw new NotFoundException('تراکنش پرداخت یافت نشد.');
    }

    if (payment.status === PaymentStatus.VERIFIED) {
      return {
        verified: true,
        alreadyVerified: true,
        orderNumber: payment.order.orderNumber,
        refId: payment.refId,
      };
    }

    if (statusParam === 'NOK' || statusParam === 'CANCELLED') {
      await this.prisma.paymentTransaction.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED },
      });
      throw new BadRequestException('پرداخت توسط کاربر لغو شد یا ناموفق بود.');
    }

    let refId = `SANDBOX-${Date.now().toString().slice(-8)}`;
    const gateway = (process.env.PAYMENT_GATEWAY || 'sandbox').toLowerCase();

    if (gateway === 'zarinpal' && process.env.PAYMENT_MERCHANT_ID) {
      const res = await fetch('https://payment.zarinpal.com/pg/v4/payment/verify.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant_id: process.env.PAYMENT_MERCHANT_ID,
          amount: Number(payment.amountToman) * 10, // Zarinpal v4 uses IRR (Rials)
          authority,
        }),
      });
      const json = (await res.json()) as { data?: { code?: number; ref_id?: number } };
      if (json.data?.code !== 100 && json.data?.code !== 101) {
        await this.prisma.paymentTransaction.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.FAILED, rawMetaJson: json as object },
        });
        throw new BadRequestException('تأیید تراکنش از سمت درگاه زرین‌پال ناموفق بود.');
      }
      refId = String(json.data.ref_id);
    }

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      await tx.paymentTransaction.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.VERIFIED, refId, verifiedAt: new Date() },
      });

      const order = await tx.order.update({
        where: { id: payment.order!.id },
        data: { status: OrderStatus.PAID, paidAt: new Date() },
        include: { items: true },
      });

      const earnedPoints = Number((order.subtotalToman - order.discountToman) / BigInt(1000000));
      if (earnedPoints > 0) {
        await tx.user.update({
          where: { id: order.userId },
          data: { loyaltyPoints: { increment: earnedPoints } },
        });
      }

      return order;
    });

    this.telegram.notifyNewOrder(updatedOrder).catch(() => undefined);
    this.sms
      .sendTransactional(
        payment.order.user.phone,
        `سفارش ${updatedOrder.orderNumber} در اسکانیاچی با موفقیت پرداخت شد. کد پیگیری: ${refId}`,
      )
      .catch(() => undefined);

    return {
      verified: true,
      orderNumber: updatedOrder.orderNumber,
      refId,
      amountToman: payment.amountToman,
    };
  }
}
