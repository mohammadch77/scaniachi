import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OtpPurpose, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { normalizeIranPhone } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload } from '../../common/guards/auth.guards';
import { TelegramService } from '../telegram/telegram.service';
import { SmsService } from '../sms/sms.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly telegram: TelegramService,
    private readonly sms: SmsService,
  ) {}

  private sha256(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }

  private get accessSecret(): string {
    return process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_in_prod';
  }

  async requestOtp(rawPhone: string, ipAddress?: string, purpose: OtpPurpose = OtpPurpose.LOGIN) {
    const phone = normalizeIranPhone(rawPhone);

    if (purpose === OtpPurpose.RESET_PASSWORD) {
      const existing = await this.prisma.user.findUnique({ where: { phone } });
      if (!existing || existing.deletedAt) {
        throw new BadRequestException('حسابی با این شماره موبایل ثبت نشده است. لطفاً ابتدا ثبت‌نام کنید.');
      }
      if (existing.isBlocked) {
        throw new ForbiddenException('حساب کاربری شما مسدود شده است. با پشتیبانی تماس بگیرید.');
      }
    }

    const cooldownAgo = new Date(Date.now() - 90 * 1000);
    const recent = await this.prisma.otpCode.findFirst({
      where: { phone, purpose, createdAt: { gte: cooldownAgo } },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      throw new BadRequestException('کد تایید به‌تازگی ارسال شده است. لطفاً ۹۰ ثانیه صبر کنید.');
    }

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = this.sha256(`${phone}:${code}`);
    const expiresAt = new Date(Date.now() + 3 * 60 * 1000);

    await this.prisma.otpCode.create({
      data: { phone, codeHash, purpose, expiresAt, ipAddress },
    });

    const smsRes = await this.sms.sendOtp(phone, code, purpose);
    if (!smsRes.ok && !smsRes.skipped) {
      throw new BadRequestException(smsRes.error || 'ارسال پیامک کد تایید ناموفق بود. لطفاً مجدداً تلاش کنید.');
    }

    if (process.env.NODE_ENV !== 'production') {
      this.logger.log(`[DEV OTP ${purpose}] Phone=${phone} Code=${code}`);
    }

    return {
      sent: true,
      smsDelivered: !smsRes.skipped && smsRes.ok,
      expiresInSeconds: 180,
      resendAfterSeconds: 90,
      ...(process.env.NODE_ENV !== 'production' ? { devOtpPreview: code } : {}),
    };
  }

  async verifyOtp(
    rawPhone: string,
    code: string,
    fullName?: string,
    meta?: { ip?: string; ua?: string },
    password?: string,
  ) {
    const phone = normalizeIranPhone(rawPhone);
    const otp = await this.prisma.otpCode.findFirst({
      where: { phone, purpose: OtpPurpose.LOGIN, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp || otp.expiresAt < new Date()) {
      throw new UnauthorizedException('کد تایید نامعتبر یا منقضی شده است.');
    }
    if (otp.attempts >= otp.maxAttempts) {
      throw new UnauthorizedException('تعداد تلاش‌های ناموفق بیش از حد مجاز است. مجدداً کد بگیرید.');
    }

    const expectedHash = this.sha256(`${phone}:${code.trim()}`);
    const match = crypto.timingSafeEqual(Buffer.from(otp.codeHash), Buffer.from(expectedHash));

    if (!match) {
      await this.prisma.otpCode.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('کد تایید واردشده صحیح نیست.');
    }

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { consumedAt: new Date() },
    });

    const passwordHash = password?.trim() ? await bcrypt.hash(password.trim(), 12) : undefined;
    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          fullName: fullName?.trim() || `کاربر ${phone.slice(-4)}`,
          ...(passwordHash ? { passwordHash } : {}),
          lastLoginAt: new Date(),
        },
      });
      this.telegram.notifyNewUser({ fullName: user.fullName, phone: user.phone }).catch(() => undefined);
    } else {
      if (user.isBlocked || user.deletedAt) {
        throw new ForbiddenException('حساب کاربری شما مسدود شده است. با پشتیبانی تماس بگیرید.');
      }
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          ...(fullName?.trim() && user.fullName.startsWith('کاربر ') ? { fullName: fullName.trim() } : {}),
          ...(passwordHash && !user.passwordHash ? { passwordHash } : {}),
          lastLoginAt: new Date(),
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    return this.issueTokens(user, meta);
  }

  async resetPasswordWithOtp(
    rawPhone: string,
    code: string,
    newPassword: string,
    meta?: { ip?: string; ua?: string },
  ) {
    const phone = normalizeIranPhone(rawPhone);
    const otp = await this.prisma.otpCode.findFirst({
      where: { phone, purpose: OtpPurpose.RESET_PASSWORD, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp || otp.expiresAt < new Date()) {
      throw new UnauthorizedException('کد بازیابی نامعتبر یا منقضی شده است.');
    }
    if (otp.attempts >= otp.maxAttempts) {
      throw new UnauthorizedException('تعداد تلاش‌های ناموفق بیش از حد مجاز است. مجدداً کد بگیرید.');
    }

    const expectedHash = this.sha256(`${phone}:${code.trim()}`);
    const match = crypto.timingSafeEqual(Buffer.from(otp.codeHash), Buffer.from(expectedHash));
    if (!match) {
      await this.prisma.otpCode.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('کد بازیابی واردشده صحیح نیست.');
    }

    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('حساب کاربری یافت نشد.');
    }
    if (user.isBlocked) {
      throw new ForbiddenException('حساب کاربری مسدود است.');
    }

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { consumedAt: new Date() },
    });

    const passwordHash = await bcrypt.hash(newPassword.trim(), 12);
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    // Revoke previous refresh tokens for security after password reset
    await this.prisma.refreshToken.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(updated, meta);
  }

  async passwordLogin(rawPhone: string, password: string, meta?: { ip?: string; ua?: string }) {
    const phone = normalizeIranPhone(rawPhone);
    const user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user || !user.passwordHash || user.deletedAt) {
      throw new UnauthorizedException('شماره موبایل یا رمز عبور نادرست است.');
    }
    if (user.isBlocked) {
      throw new ForbiddenException('حساب کاربری مسدود است.');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new ForbiddenException('حساب شما به‌دلیل تلاش ناموفق به‌طور موقت قفل شده است.');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      const nextFails = user.failedLoginAttempts + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: nextFails,
          lockedUntil: nextFails >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      throw new UnauthorizedException('شماره موبایل یا رمز عبور نادرست است.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    return this.issueTokens(user, meta);
  }

  private async issueTokens(user: User, meta?: { ip?: string; ua?: string }) {
    const payload: AuthUserPayload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      isPartnerApproved: user.isPartnerApproved,
    };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.accessSecret,
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    });

    const rawRefresh = crypto.randomBytes(48).toString('hex');
    const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 14);
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.sha256(rawRefresh),
        ipAddress: meta?.ip,
        userAgent: meta?.ua?.slice(0, 290),
        expiresAt: new Date(Date.now() + refreshDays * 86400 * 1000),
      },
    });

    return {
      accessToken,
      refreshToken: rawRefresh,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        role: user.role,
        isPartnerApproved: user.isPartnerApproved,
        loyaltyPoints: user.loyaltyPoints,
      },
    };
  }

  async refresh(rawRefresh: string, meta?: { ip?: string; ua?: string }) {
    const tokenHash = this.sha256(rawRefresh);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date() || stored.user.isBlocked) {
      throw new UnauthorizedException('نشست کاربری معتبر نیست.');
    }
    // Rotate refresh token (revoke old, issue fresh)
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    return this.issueTokens(stored.user, meta);
  }

  async logout(rawRefresh?: string) {
    if (!rawRefresh) return { ok: true };
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.sha256(rawRefresh), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async getProfile(userId: string) {
    const [user, lastLedger, lastAddressRow, lastOrder] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          phone: true,
          email: true,
          fullName: true,
          role: true,
          isPartnerApproved: true,
          partnerCompanyName: true,
          partnerCreditLimit: true,
          loyaltyPoints: true,
          preferredLocale: true,
          preferredCurrency: true,
          createdAt: true,
        },
      }),
      this.prisma.walletLedger.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: { balanceAfterToman: true },
      }),
      this.prisma.address.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: {
          recipientName: true,
          recipientPhone: true,
          province: true,
          city: true,
          fullAddress: true,
          preferredCarrier: true,
        },
      }),
      this.prisma.order.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: { addressSnapshotJson: true },
      }),
    ]);
    if (!user) throw new UnauthorizedException('کاربر یافت نشد.');
    const snap = (lastOrder?.addressSnapshotJson || null) as Record<string, string> | null;
    const lastAddress = lastAddressRow || (snap ? {
      recipientName: snap.recipientName || user.fullName,
      recipientPhone: snap.recipientPhone || user.phone,
      province: snap.province || '',
      city: snap.city || '',
      fullAddress: snap.fullAddress || '',
      preferredCarrier: snap.preferredCarrier || '',
    } : null);
    return {
      ...user,
      walletBalanceToman: lastLedger?.balanceAfterToman ?? BigInt(0),
      lastAddress,
    };
  }
}
