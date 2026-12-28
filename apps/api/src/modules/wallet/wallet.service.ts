import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PaymentStatus, Prisma, WalletTxType, WithdrawalStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import {
  AdminAdjustWalletDto,
  RequestWithdrawalDto,
  ReviewWithdrawalDto,
  SubmitWalletCardToCardDto,
} from './wallet.dto';

@Injectable()
export class WalletService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  /**
   * Concurrency-safe, immutable append-only ledger writer.
   * Uses PostgreSQL per-user transaction advisory lock so two parallel requests
   * can NEVER double-spend or corrupt running balance.
   */
  async appendEntryInTx(
    tx: Prisma.TransactionClient,
    params: {
      userId: string;
      txType: WalletTxType;
      amountToman: bigint; // positive credit or negative debit
      reason: string;
      idempotencyKey: string;
      referenceOrderId?: string;
      actorUserId?: string;
      allowPartnerCredit?: boolean;
    },
  ) {
    // 1. Idempotency check (prevents duplicate webhook/retry double-credit or double-debit)
    const existing = await tx.walletLedger.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
    });
    if (existing) return existing;

    // 2. Per-user PostgreSQL advisory lock scoped to this transaction
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${params.userId}))`;

    const [user, lastEntry] = await Promise.all([
      tx.user.findUnique({
        where: { id: params.userId },
        select: { id: true, isPartnerApproved: true, partnerCreditLimit: true },
      }),
      tx.walletLedger.findFirst({
        where: { userId: params.userId },
        orderBy: { createdAt: 'desc' },
        select: { balanceAfterToman: true },
      }),
    ]);

    if (!user) throw new NotFoundException('کاربر یافت نشد.');

    const currentBalance = lastEntry?.balanceAfterToman ?? BigInt(0);
    const nextBalance = currentBalance + params.amountToman;

    // 3. Enforce balance floor (partner credit limit allowed ONLY for order payments, NEVER for cash withdrawal)
    const allowedFloor =
      params.allowPartnerCredit && user.isPartnerApproved ? -user.partnerCreditLimit : BigInt(0);

    if (nextBalance < allowedFloor) {
      throw new BadRequestException('موجودی کیف پول (یا اعتبار همکاری) برای انجام این تراکنش کافی نیست.');
    }

    return tx.walletLedger.create({
      data: {
        userId: params.userId,
        txType: params.txType,
        amountToman: params.amountToman,
        balanceAfterToman: nextBalance,
        referenceOrderId: params.referenceOrderId ?? null,
        reason: params.reason,
        actorUserId: params.actorUserId ?? null,
        idempotencyKey: params.idempotencyKey,
      },
    });
  }

  async getMyWallet(userId: string) {
    const [user, entries, withdrawals, depositRequests] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          isPartnerApproved: true,
          partnerCompanyName: true,
          partnerCreditLimit: true,
          loyaltyPoints: true,
        },
      }),
      this.prisma.walletLedger.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.withdrawalRequest.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      this.prisma.paymentTransaction.findMany({
        where: { userId, gateway: 'wallet-c2c' },
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          amountToman: true,
          refId: true,
          receiptImageUrl: true,
          status: true,
          rawMetaJson: true,
          createdAt: true,
        },
      }),
    ]);

    const balanceToman = entries[0]?.balanceAfterToman ?? BigInt(0);
    const creditLimitToman = user?.isPartnerApproved ? user.partnerCreditLimit : BigInt(0);
    const availableForPurchaseToman = balanceToman + creditLimitToman;

    return {
      balanceToman,
      creditLimitToman,
      availableForPurchaseToman,
      loyaltyPoints: user?.loyaltyPoints ?? 0,
      transactions: entries,
      withdrawals,
      depositRequests,
    };
  }

  async submitCardToCardDeposit(userId: string, dto: SubmitWalletCardToCardDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { fullName: true, phone: true },
    });
    if (!user) throw new NotFoundException('کاربر یافت نشد.');

    const authority = `WC2C-${crypto.randomBytes(10).toString('hex')}`;
    const payment = await this.prisma.paymentTransaction.create({
      data: {
        userId,
        gateway: 'wallet-c2c',
        authority,
        refId: dto.refCode.trim(),
        amountToman: BigInt(dto.amountToman),
        receiptImageUrl: dto.receiptImageUrl.trim(),
        status: PaymentStatus.INITIATED,
        rawMetaJson: { purpose: 'WALLET_C2C_DEPOSIT' },
      },
    });

    this.telegram
      .notifyWalletDepositReceipt({
        customerName: user.fullName,
        phone: user.phone,
        amountToman: payment.amountToman,
        receiptImageUrl: payment.receiptImageUrl || dto.receiptImageUrl,
        refCode: payment.refId,
      })
      .catch(() => undefined);

    return payment;
  }

  async listWalletDepositsForAdmin() {
    return this.prisma.paymentTransaction.findMany({
      where: { gateway: 'wallet-c2c' },
      orderBy: { createdAt: 'desc' },
      take: 80,
      include: {
        user: { select: { id: true, fullName: true, phone: true } },
      },
    });
  }

  async reviewWalletDeposit(
    adminId: string,
    depositId: string,
    body: { approve: boolean; adminNote?: string },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.paymentTransaction.findUnique({ where: { id: depositId } });
      if (!payment || payment.gateway !== 'wallet-c2c') {
        throw new NotFoundException('درخواست شارژ کیف پول یافت نشد.');
      }
      if (payment.status === PaymentStatus.VERIFIED) {
        return { ok: true, alreadyVerified: true };
      }

      const meta = (payment.rawMetaJson && typeof payment.rawMetaJson === 'object'
        ? payment.rawMetaJson
        : {}) as Record<string, unknown>;

      if (body.approve) {
        await tx.paymentTransaction.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.VERIFIED,
            verifiedAt: new Date(),
            rawMetaJson: { ...meta, adminNote: body.adminNote?.trim() || null },
          },
        });
        await this.appendEntryInTx(tx, {
          userId: payment.userId,
          txType: WalletTxType.DEPOSIT_GATEWAY,
          amountToman: payment.amountToman,
          reason: `شارژ کارت‌به‌کارت کیف پول (کد پیگیری/کارت: ${payment.refId || '—'})${body.adminNote ? ` — ${body.adminNote}` : ''}`,
          idempotencyKey: `wallet-c2c:${payment.id}`,
          actorUserId: adminId,
        });
      } else {
        await tx.paymentTransaction.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            rawMetaJson: { ...meta, adminNote: body.adminNote?.trim() || 'رسید تأیید نشد' },
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorUserId: adminId,
          action: body.approve ? 'WALLET_C2C_APPROVED' : 'WALLET_C2C_REJECTED',
          entityType: 'PaymentTransaction',
          entityId: payment.id,
          afterJson: { amountToman: payment.amountToman.toString(), approve: body.approve, adminNote: body.adminNote },
        },
      });

      return { ok: true, approved: body.approve };
    });
  }

  async initiateDeposit(userId: string, amountToman: number) {
    const authority = `WAL-${crypto.randomBytes(12).toString('hex')}`;
    const payment = await this.prisma.paymentTransaction.create({
      data: {
        userId,
        gateway: process.env.PAYMENT_GATEWAY || 'sandbox',
        authority,
        amountToman: BigInt(amountToman),
        status: PaymentStatus.INITIATED,
        rawMetaJson: { purpose: 'WALLET_DEPOSIT' },
      },
    });
    return {
      paymentId: payment.id,
      authority,
      amountToman,
      redirectUrl: `/account/wallet?depositAuthority=${authority}`,
    };
  }

  async verifyDeposit(userId: string, authority: string, refId?: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.paymentTransaction.findUnique({ where: { authority } });
      if (!payment || payment.userId !== userId) {
        throw new NotFoundException('تراکنش شارژ کیف پول یافت نشد.');
      }
      if (payment.status === PaymentStatus.VERIFIED) {
        return { alreadyVerified: true, amountToman: payment.amountToman };
      }

      await tx.paymentTransaction.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.VERIFIED,
          refId: refId || `REF-${Date.now()}`,
          verifiedAt: new Date(),
        },
      });

      const entry = await this.appendEntryInTx(tx, {
        userId,
        txType: WalletTxType.DEPOSIT_GATEWAY,
        amountToman: payment.amountToman,
        reason: `شارژ آنلاین کیف پول (کد پیگیری: ${refId || authority})`,
        idempotencyKey: `deposit:${payment.id}`,
      });

      return { verified: true, entry };
    });
  }

  async requestWithdrawal(userId: string, dto: RequestWithdrawalDto) {
    const amount = BigInt(dto.amountToman);
    const withdrawal = await this.prisma.$transaction(async (tx) => {
      const created = await tx.withdrawalRequest.create({
        data: {
          userId,
          amountToman: amount,
          iban: dto.iban.toUpperCase(),
          accountHolder: dto.accountHolder.trim(),
          status: WithdrawalStatus.PENDING,
        },
        include: { user: { select: { fullName: true, phone: true } } },
      });

      // Immediately lock funds in immutable ledger (cash balance only — credit limit NOT withdrawable)
      await this.appendEntryInTx(tx, {
        userId,
        txType: WalletTxType.WITHDRAWAL_LOCK,
        amountToman: -amount,
        reason: `مسدودسازی بابت درخواست برداشت به شبا ${dto.iban}`,
        idempotencyKey: `withdrawal-lock:${created.id}`,
        allowPartnerCredit: false,
      });

      return created;
    });

    this.telegram.notifyWithdrawalRequest(withdrawal).catch(() => undefined);
    return withdrawal;
  }

  async listWithdrawalsForAdmin(status?: WithdrawalStatus) {
    return this.prisma.withdrawalRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { id: true, fullName: true, phone: true, partnerCompanyName: true } },
      },
    });
  }

  async reviewWithdrawal(adminId: string, withdrawalId: string, dto: ReviewWithdrawalDto) {
    return this.prisma.$transaction(async (tx) => {
      const wr = await tx.withdrawalRequest.findUnique({ where: { id: withdrawalId } });
      if (!wr) throw new NotFoundException('درخواست برداشت یافت نشد.');
      if (wr.status === WithdrawalStatus.PAID || wr.status === WithdrawalStatus.REJECTED) {
        throw new BadRequestException('این درخواست قبلاً تعیین تکلیف شده است.');
      }

      const updated = await tx.withdrawalRequest.update({
        where: { id: wr.id },
        data: {
          status: dto.status,
          bankTrackingCode: dto.bankTrackingCode?.trim() || wr.bankTrackingCode,
          adminNote: dto.adminNote?.trim() || wr.adminNote,
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
      });

      // If rejected, automatically refund the locked amount back into the user's ledger
      if (dto.status === WithdrawalStatus.REJECTED) {
        await this.appendEntryInTx(tx, {
          userId: wr.userId,
          txType: WalletTxType.WITHDRAWAL_REFUND,
          amountToman: wr.amountToman,
          reason: `بازگشت وجه درخواست برداشت ردشده (${dto.adminNote || 'بدون توضیح'})`,
          idempotencyKey: `withdrawal-refund:${wr.id}`,
          actorUserId: adminId,
        });
      }

      await tx.auditLog.create({
        data: {
          actorUserId: adminId,
          action: `WITHDRAWAL_${dto.status}`,
          entityType: 'WithdrawalRequest',
          entityId: wr.id,
          beforeJson: { status: wr.status },
          afterJson: { status: updated.status, bankTrackingCode: updated.bankTrackingCode },
        },
      });

      return updated;
    });
  }

  async adminAdjustWallet(adminId: string, dto: AdminAdjustWalletDto) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.partnerCreditLimit !== undefined) {
        await tx.user.update({
          where: { id: dto.userId },
          data: { partnerCreditLimit: BigInt(dto.partnerCreditLimit) },
        });
      }

      let entry = null;
      if (dto.amountToman !== 0) {
        entry = await this.appendEntryInTx(tx, {
          userId: dto.userId,
          txType: dto.txType ?? WalletTxType.ADMIN_ADJUSTMENT,
          amountToman: BigInt(dto.amountToman),
          reason: dto.reason.trim(),
          idempotencyKey: `admin-adj:${adminId}:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`,
          actorUserId: adminId,
          allowPartnerCredit: true,
        });
      }

      await tx.auditLog.create({
        data: {
          actorUserId: adminId,
          action: 'ADMIN_WALLET_ADJUST',
          entityType: 'User',
          entityId: dto.userId,
          afterJson: {
            txType: dto.txType,
            amountToman: dto.amountToman,
            partnerCreditLimit: dto.partnerCreditLimit,
            reason: dto.reason,
          },
        },
      });

      return { ok: true, entry };
    });
  }
}
