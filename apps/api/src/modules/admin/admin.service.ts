import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import {
  BannerSlot,
  DiscountType,
  MediaType,
  OrderStatus,
  PartCondition,
  PartnerAppStatus,
  PaymentStatus,
  Prisma,
  UserRole,
} from '@prisma/client';
import { normalizeIranPhone, toFinglishSlug } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import { SmsService } from '../sms/sms.service';
import { mergeSiteSettings } from '../cms/default-settings';
import {
  AdminCreateCategoryDto,
  AdminCreateProductDto,
  AdminUpdateCategoryDto,
  AdminUpdateMissingPartDto,
  AdminUpdateOrderDto,
  AdminUpdateProductDto,
  AdminUpdateUserPartnerDto,
} from './admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
    private readonly sms: SmsService,
  ) {}

  async getDashboardSummary() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [
      todayRevenueAgg,
      totalOrders,
      pendingOrders,
      totalUsers,
      approvedPartners,
      newMissingParts,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: {
          createdAt: { gte: startOfDay },
          status: { in: [OrderStatus.PAID, OrderStatus.PREPARING, OrderStatus.SHIPPED, OrderStatus.DELIVERED] },
        },
        _sum: { subtotalToman: true },
      }),
      this.prisma.order.count(),
      this.prisma.order.count({
        where: { status: { in: [OrderStatus.PENDING_PAYMENT, OrderStatus.AWAITING_RECEIPT_REVIEW, OrderStatus.PAID] } },
      }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { isPartnerApproved: true, deletedAt: null } }),
      this.prisma.missingPartRequest.count({ where: { status: 'NEW' } }),
      this.prisma.product.count({ where: { isActive: true, deletedAt: null, stockQty: { lte: 2 } } }),
      this.prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: { select: { fullName: true, phone: true, isPartnerApproved: true } },
          items: { select: { titleFa: true, partNumber: true, quantity: true } },
        },
      }),
    ]);

    return {
      kpis: {
        todaySalesToman: todayRevenueAgg._sum.subtotalToman ?? BigInt(0),
        totalOrders,
        pendingOrders,
        totalUsers,
        approvedPartners,
        newMissingParts,
        lowStockProducts,
      },
      recentOrders,
    };
  }

  async createProduct(adminId: string, dto: AdminCreateProductDto) {
    const slug = dto.slug?.trim() || toFinglishSlug(dto.titleFa, dto.partNumber);
    const cleanPn = dto.partNumber.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const sku = `SC-${cleanPn || Date.now()}`;

    const product = await this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        slug,
        sku,
        partNumber: dto.partNumber.trim(),
        titleFa: dto.titleFa.trim(),
        titleEn: dto.titleEn?.trim() || null,
        titleAr: dto.titleAr?.trim() || null,
        shortDescFa: dto.shortDescFa?.trim() || null,
        shortDescEn: dto.shortDescEn?.trim() || null,
        descriptionFa: dto.descriptionFa.trim(),
        descriptionEn: dto.descriptionEn?.trim() || null,
        descriptionAr: dto.descriptionAr?.trim() || null,
        condition: dto.condition ?? PartCondition.GENUINE_USED_EU,
        warrantyFa: dto.warrantyFa?.trim() || '۴۸ ساعت مهلت تست فنی و تضمین اصالت',
        warrantyEn: dto.warrantyEn?.trim() || '48h Technical Test & Authenticity Guarantee',
        compatibleModels: dto.compatibleModels ?? [],
        tags: dto.tags ?? [],
        tagsEn: dto.tagsEn ?? [],
        specsJson: dto.specsJson ? (dto.specsJson as unknown as Prisma.InputJsonValue) : undefined,
        specsEnJson: dto.specsEnJson ? (dto.specsEnJson as unknown as Prisma.InputJsonValue) : undefined,
        faqsJson: dto.faqsJson ? (dto.faqsJson as unknown as Prisma.InputJsonValue) : undefined,
        faqsEnJson: dto.faqsEnJson ? (dto.faqsEnJson as unknown as Prisma.InputJsonValue) : undefined,
        focusKeyword: dto.focusKeyword?.trim() || null,
        seoTitleFa: dto.seoTitleFa?.trim() || `خرید ${dto.titleFa.trim()} کد ${dto.partNumber.trim()} | اسکانیاچی`,
        seoDescFa: dto.seoDescFa?.trim() || dto.shortDescFa?.trim() || null,
        pricingCurrency: dto.pricingCurrency,
        basePriceAmount: dto.basePriceAmount,
        priceToman: BigInt(dto.priceToman),
        compareAtPriceToman: dto.compareAtPriceToman ? BigInt(dto.compareAtPriceToman) : null,
        partnerPriceToman: dto.partnerPriceToman ? BigInt(dto.partnerPriceToman) : null,
        stockQty: dto.stockQty,
        isFeatured: dto.isFeatured ?? false,
        hasVideo: dto.hasVideo ?? false,
        publishedAt: new Date(),
        ...(dto.featuredImageUrl?.trim()
          ? {
              media: {
                create: {
                  type: MediaType.IMAGE,
                  url: dto.featuredImageUrl.trim(),
                  altFa: dto.featuredImageAlt?.trim() || dto.titleFa.trim(),
                  mimeType: 'image/png',
                  sizeBytes: 0,
                  isPrimary: true,
                  sortOrder: 0,
                },
              },
            }
          : {}),
      },
      include: {
        category: { select: { id: true, nameFa: true, slug: true } },
        media: { orderBy: { sortOrder: 'asc' } },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'PRODUCT_CREATE',
        entityType: 'Product',
        entityId: product.id,
        afterJson: { slug: product.slug, partNumber: product.partNumber, priceToman: dto.priceToman },
      },
    });

    return product;
  }

  async listOrders(status?: OrderStatus) {
    return this.prisma.order.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 150,
      include: {
        user: { select: { id: true, fullName: true, phone: true, isPartnerApproved: true } },
        shippingMethod: { select: { titleFa: true } },
        items: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 3,
          select: {
            id: true,
            gateway: true,
            status: true,
            amountToman: true,
            receiptImageUrl: true,
            refId: true,
            verifiedAt: true,
            createdAt: true,
          },
        },
      },
    });
  }

  async reviewOrderReceipt(
    adminId: string,
    orderId: string,
    body: { approve: boolean; adminNote?: string },
  ) {
    const existing = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { id: true, phone: true, telegramChatId: true } },
        payments: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    if (!existing) throw new NotFoundException('سفارش یافت نشد.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const latestPayment = existing.payments[0];
      if (latestPayment) {
        await tx.paymentTransaction.update({
          where: { id: latestPayment.id },
          data: {
            status: body.approve ? PaymentStatus.VERIFIED : PaymentStatus.FAILED,
            verifiedAt: body.approve ? new Date() : null,
          },
        });
      }

      const nextStatus = body.approve ? OrderStatus.PAID : OrderStatus.PENDING_PAYMENT;
      const ord = await tx.order.update({
        where: { id: orderId },
        data: {
          status: nextStatus,
          paidAt: body.approve ? new Date() : existing.paidAt,
          adminNote: body.adminNote?.trim() || existing.adminNote,
        },
      });

      if (body.approve) {
        const total = existing.subtotalToman - existing.discountToman + existing.shippingCostToman;
        const pts = Number(total / BigInt(1000000));
        if (pts > 0) {
          await tx.user.update({
            where: { id: existing.userId },
            data: { loyaltyPoints: { increment: pts } },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          actorUserId: adminId,
          action: body.approve ? 'ORDER_RECEIPT_APPROVED' : 'ORDER_RECEIPT_REJECTED',
          entityType: 'Order',
          entityId: orderId,
          beforeJson: { status: existing.status },
          afterJson: { status: nextStatus, adminNote: body.adminNote || null },
        },
      });

      return ord;
    });

    await this.telegram.notifyOrderStatusChange(
      updated.orderNumber,
      updated.status,
      updated.trackingCode,
      existing.user.telegramChatId,
    );

    return updated;
  }

  async updateOrderStatus(adminId: string, orderId: string, dto: AdminUpdateOrderDto) {
    const existing = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { phone: true, telegramChatId: true } } },
    });
    if (!existing) throw new NotFoundException('سفارش یافت نشد.');

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: dto.status,
        trackingCode: dto.trackingCode?.trim() ?? existing.trackingCode,
        adminNote: dto.adminNote?.trim() ?? existing.adminNote,
        shippedAt: dto.status === OrderStatus.SHIPPED ? new Date() : existing.shippedAt,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'ORDER_STATUS_UPDATE',
        entityType: 'Order',
        entityId: orderId,
        beforeJson: { status: existing.status, trackingCode: existing.trackingCode },
        afterJson: { status: updated.status, trackingCode: updated.trackingCode },
      },
    });

    await this.telegram.notifyOrderStatusChange(
      updated.orderNumber,
      updated.status,
      updated.trackingCode,
      existing.user.telegramChatId,
    );

    if (updated.status === OrderStatus.SHIPPED && updated.trackingCode) {
      this.sms
        .sendTransactional(
          existing.user.phone,
          `سفارش ${updated.orderNumber} از اسکانیاچی ارسال شد. شماره بارنامه/رهگیری: ${updated.trackingCode}`,
        )
        .catch(() => undefined);
    }

    return updated;
  }

  private async getStaffRolesMap(): Promise<Record<string, 'OPERATIONS_ADMIN' | 'WRITER'>> {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: 'staffRolesMap' } });
    if (row?.value && typeof row.value === 'object' && !Array.isArray(row.value)) {
      return row.value as Record<string, 'OPERATIONS_ADMIN' | 'WRITER'>;
    }
    return {};
  }

  private async setStaffRoleEntry(userId: string, level: 'OPERATIONS_ADMIN' | 'WRITER' | null) {
    const current = await this.getStaffRolesMap();
    const next = { ...current };
    if (level) {
      next[userId] = level;
    } else {
      delete next[userId];
    }
    await this.prisma.siteSetting.upsert({
      where: { key: 'staffRolesMap' },
      update: { value: next as unknown as Prisma.InputJsonValue },
      create: { key: 'staffRolesMap', value: next as unknown as Prisma.InputJsonValue },
    });
  }

  async getAdminProfile(userId: string) {
    const [user, staffMap] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, fullName: true, phone: true, role: true },
      }),
      this.getStaffRolesMap(),
    ]);
    if (!user) throw new NotFoundException('کاربر یافت نشد.');
    const staffLevel =
      user.role === UserRole.ADMIN
        ? 'SUPER_ADMIN'
        : user.role === UserRole.STAFF
          ? staffMap[user.id] || 'OPERATIONS_ADMIN'
          : null;
    return { ...user, staffLevel };
  }

  async listUsers() {
    const [users, staffMap] = await Promise.all([
      this.prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 200,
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
          isBlocked: true,
          telegramChatId: true,
          lastLoginAt: true,
          createdAt: true,
          walletTransactions: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { balanceAfterToman: true },
          },
          _count: { select: { orders: true } },
        },
      }),
      this.getStaffRolesMap(),
    ]);

    return users.map(({ walletTransactions, ...u }) => ({
      ...u,
      staffLevel:
        u.role === UserRole.ADMIN
          ? 'SUPER_ADMIN'
          : u.role === UserRole.STAFF
            ? staffMap[u.id] || 'OPERATIONS_ADMIN'
            : null,
      walletBalanceToman: walletTransactions[0]?.balanceAfterToman ?? BigInt(0),
    }));
  }

  async createUserByAdmin(
    adminId: string,
    body: {
      fullName: string;
      phone: string;
      password?: string;
      email?: string;
      role?: UserRole;
      staffLevel?: 'OPERATIONS_ADMIN' | 'WRITER' | null;
      partnerCompanyName?: string;
    },
  ) {
    const phone = normalizeIranPhone(body.phone || '');
    if (!/^09\d{9}$/.test(phone)) {
      throw new BadRequestException('شماره موبایل معتبر ۱۱ رقمی (با 09) وارد کنید.');
    }
    const existing = await this.prisma.user.findUnique({ where: { phone } });
    if (existing) {
      throw new BadRequestException('کاربری با این شماره موبایل از قبل ثبت شده است.');
    }
    const role = body.role ?? UserRole.CUSTOMER;
    const isAdminOrStaff = role === UserRole.ADMIN || role === UserRole.STAFF;
    if (isAdminOrStaff && (!body.password || body.password.trim().length < 6)) {
      throw new BadRequestException('برای ایجاد ادمین یا نویسنده، رمز عبور حداقل ۶ کاراکتر الزامی است.');
    }
    const passwordHash = body.password?.trim() ? await bcrypt.hash(body.password.trim(), 12) : null;

    const created = await this.prisma.user.create({
      data: {
        phone,
        fullName: body.fullName.trim(),
        email: body.email?.trim() || null,
        passwordHash,
        role,
        isPartnerApproved: role === UserRole.PARTNER,
        partnerCompanyName: body.partnerCompanyName?.trim() || null,
      },
    });

    if (role === UserRole.STAFF) {
      await this.setStaffRoleEntry(created.id, body.staffLevel || 'OPERATIONS_ADMIN');
    }

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'USER_ADMIN_CREATE',
        entityType: 'User',
        entityId: created.id,
        afterJson: { phone: created.phone, fullName: created.fullName, role: created.role, staffLevel: body.staffLevel || null },
      },
    });

    return {
      id: created.id,
      phone: created.phone,
      fullName: created.fullName,
      role: created.role,
      staffLevel: role === UserRole.ADMIN ? 'SUPER_ADMIN' : role === UserRole.STAFF ? body.staffLevel || 'OPERATIONS_ADMIN' : null,
    };
  }

  async updateStaffRole(
    adminId: string,
    userId: string,
    body: { role: UserRole; staffLevel?: 'OPERATIONS_ADMIN' | 'WRITER' | null; password?: string },
  ) {
    const passwordHash = body.password?.trim() ? await bcrypt.hash(body.password.trim(), 12) : undefined;
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: body.role,
        ...(passwordHash ? { passwordHash } : {}),
      },
    });

    if (body.role === UserRole.STAFF) {
      await this.setStaffRoleEntry(userId, body.staffLevel || 'OPERATIONS_ADMIN');
    } else {
      await this.setStaffRoleEntry(userId, null);
    }

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'STAFF_ROLE_UPDATE',
        entityType: 'User',
        entityId: userId,
        afterJson: { role: body.role, staffLevel: body.staffLevel || null },
      },
    });
    return updated;
  }

  async getUserDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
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
        isBlocked: true,
        telegramChatId: true,
        preferredLocale: true,
        preferredCurrency: true,
        lastLoginAt: true,
        createdAt: true,
        addresses: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!user) throw new NotFoundException('کاربر یافت نشد.');

    const [orders, walletLedger, withdrawals, missingParts] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          items: true,
          shippingMethod: { select: { titleFa: true } },
          payments: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            select: { id: true, gateway: true, status: true, receiptImageUrl: true, refId: true },
          },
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
      this.prisma.missingPartRequest.findMany({
        where: { OR: [{ userId }, { phone: user.phone }] },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const walletBalanceToman = walletLedger[0]?.balanceAfterToman ?? BigInt(0);
    return {
      user,
      walletBalanceToman,
      walletLedger,
      orders,
      withdrawals,
      missingParts,
    };
  }

  async updateUserProfile(
    adminId: string,
    userId: string,
    body: {
      fullName?: string;
      email?: string | null;
      partnerCompanyName?: string | null;
      partnerCreditLimit?: number;
      role?: UserRole;
      isPartnerApproved?: boolean;
      isBlocked?: boolean;
      telegramChatId?: string | null;
    },
  ) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(body.fullName !== undefined ? { fullName: body.fullName.trim() } : {}),
        ...(body.email !== undefined ? { email: body.email?.trim() || null } : {}),
        ...(body.partnerCompanyName !== undefined ? { partnerCompanyName: body.partnerCompanyName?.trim() || null } : {}),
        ...(body.partnerCreditLimit !== undefined ? { partnerCreditLimit: BigInt(body.partnerCreditLimit) } : {}),
        ...(body.role !== undefined ? { role: body.role } : {}),
        ...(body.isPartnerApproved !== undefined ? { isPartnerApproved: body.isPartnerApproved } : {}),
        ...(body.isBlocked !== undefined ? { isBlocked: body.isBlocked } : {}),
        ...(body.telegramChatId !== undefined ? { telegramChatId: body.telegramChatId?.trim() || null } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'USER_PROFILE_UPDATE',
        entityType: 'User',
        entityId: userId,
        afterJson: { fullName: updated.fullName, role: updated.role, isPartnerApproved: updated.isPartnerApproved, isBlocked: updated.isBlocked },
      },
    });
    return updated;
  }

  async updateUserPartner(adminId: string, userId: string, dto: AdminUpdateUserPartnerDto) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: dto.role,
        isPartnerApproved: dto.isPartnerApproved,
        partnerCompanyName: dto.partnerCompanyName?.trim() || null,
        ...(dto.partnerCreditLimit !== undefined ? { partnerCreditLimit: BigInt(dto.partnerCreditLimit) } : {}),
        ...(dto.isBlocked !== undefined ? { isBlocked: dto.isBlocked } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'USER_PARTNER_UPDATE',
        entityType: 'User',
        entityId: userId,
        afterJson: { role: dto.role, isPartnerApproved: dto.isPartnerApproved },
      },
    });
    return updated;
  }

  async listMissingParts() {
    return this.prisma.missingPartRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async updateMissingPart(adminId: string, id: string, dto: AdminUpdateMissingPartDto) {
    const updated = await this.prisma.missingPartRequest.update({
      where: { id },
      data: { status: dto.status, adminNote: dto.adminNote?.trim() || undefined },
    });
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'MISSING_PART_UPDATE',
        entityType: 'MissingPartRequest',
        entityId: id,
        afterJson: { status: dto.status },
      },
    });
    return updated;
  }

  async listProducts() {
    return this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        category: { select: { id: true, nameFa: true, slug: true } },
        media: { orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  async updateProduct(adminId: string, id: string, patch: AdminUpdateProductDto) {
    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        ...(patch.categoryId !== undefined ? { categoryId: patch.categoryId } : {}),
        ...(patch.partNumber !== undefined ? { partNumber: patch.partNumber.trim() } : {}),
        ...(patch.titleFa !== undefined ? { titleFa: patch.titleFa.trim() } : {}),
        ...(patch.titleEn !== undefined ? { titleEn: patch.titleEn?.trim() || null } : {}),
        ...(patch.slug !== undefined ? { slug: patch.slug.trim() } : {}),
        ...(patch.shortDescFa !== undefined ? { shortDescFa: patch.shortDescFa?.trim() || null } : {}),
        ...(patch.shortDescEn !== undefined ? { shortDescEn: patch.shortDescEn?.trim() || null } : {}),
        ...(patch.descriptionFa !== undefined ? { descriptionFa: patch.descriptionFa.trim() } : {}),
        ...(patch.descriptionEn !== undefined ? { descriptionEn: patch.descriptionEn?.trim() || null } : {}),
        ...(patch.condition !== undefined ? { condition: patch.condition } : {}),
        ...(patch.warrantyFa !== undefined ? { warrantyFa: patch.warrantyFa?.trim() || null } : {}),
        ...(patch.warrantyEn !== undefined ? { warrantyEn: patch.warrantyEn?.trim() || null } : {}),
        ...(patch.compatibleModels !== undefined ? { compatibleModels: patch.compatibleModels } : {}),
        ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
        ...(patch.tagsEn !== undefined ? { tagsEn: patch.tagsEn } : {}),
        ...(patch.specsJson !== undefined
          ? { specsJson: patch.specsJson ? (patch.specsJson as unknown as Prisma.InputJsonValue) : Prisma.DbNull }
          : {}),
        ...(patch.specsEnJson !== undefined
          ? { specsEnJson: patch.specsEnJson ? (patch.specsEnJson as unknown as Prisma.InputJsonValue) : Prisma.DbNull }
          : {}),
        ...(patch.faqsJson !== undefined
          ? { faqsJson: patch.faqsJson as unknown as Prisma.InputJsonValue }
          : {}),
        ...(patch.faqsEnJson !== undefined
          ? { faqsEnJson: patch.faqsEnJson as unknown as Prisma.InputJsonValue }
          : {}),
        ...(patch.focusKeyword !== undefined ? { focusKeyword: patch.focusKeyword?.trim() || null } : {}),
        ...(patch.seoTitleFa !== undefined ? { seoTitleFa: patch.seoTitleFa?.trim() || null } : {}),
        ...(patch.seoDescFa !== undefined ? { seoDescFa: patch.seoDescFa?.trim() || null } : {}),
        ...(patch.priceToman !== undefined ? { priceToman: BigInt(patch.priceToman) } : {}),
        ...(patch.compareAtPriceToman !== undefined
          ? {
              compareAtPriceToman:
                patch.compareAtPriceToman === null ? null : BigInt(patch.compareAtPriceToman),
            }
          : {}),
        ...(patch.partnerPriceToman !== undefined
          ? { partnerPriceToman: patch.partnerPriceToman === null ? null : BigInt(patch.partnerPriceToman) }
          : {}),
        ...(patch.stockQty !== undefined ? { stockQty: patch.stockQty } : {}),
        ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
        ...(patch.isFeatured !== undefined ? { isFeatured: patch.isFeatured } : {}),
        ...(patch.hasVideo !== undefined ? { hasVideo: patch.hasVideo } : {}),
      },
      include: {
        category: { select: { id: true, nameFa: true, slug: true } },
        media: { orderBy: { sortOrder: 'asc' } },
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'PRODUCT_UPDATE',
        entityType: 'Product',
        entityId: id,
        afterJson: { titleFa: updated.titleFa, slug: updated.slug, stockQty: updated.stockQty },
      },
    });
    return updated;
  }

  async deleteProduct(adminId: string, id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('محصول یافت نشد.');
    await this.prisma.product.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'PRODUCT_DELETE', entityType: 'Product', entityId: id },
    });
    return { deleted: true };
  }

  async attachProductMedia(
    adminId: string,
    productId: string,
    media: {
      url: string;
      type: MediaType;
      mimeType: string;
      sizeBytes: number;
      altFa?: string;
      isPrimary?: boolean;
    },
  ) {
    if (media.isPrimary) {
      await this.prisma.productMedia.updateMany({
        where: { productId, type: MediaType.IMAGE },
        data: { isPrimary: false },
      });
    }
    const created = await this.prisma.productMedia.create({
      data: {
        productId,
        url: media.url,
        type: media.type,
        mimeType: media.mimeType,
        sizeBytes: media.sizeBytes,
        altFa: media.altFa || null,
        isPrimary: media.isPrimary ?? false,
      },
    });
    if (media.type === MediaType.VIDEO) {
      await this.prisma.product.update({ where: { id: productId }, data: { hasVideo: true } });
    }
    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'PRODUCT_MEDIA_ADD',
        entityType: 'Product',
        entityId: productId,
        afterJson: { url: media.url, type: media.type, isPrimary: media.isPrimary ?? false },
      },
    });
    return created;
  }

  async deleteProductMedia(adminId: string, mediaId: string) {
    const existing = await this.prisma.productMedia.findUnique({ where: { id: mediaId } });
    if (!existing) throw new NotFoundException('فایل رسانه یافت نشد.');
    await this.prisma.productMedia.delete({ where: { id: mediaId } });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'PRODUCT_MEDIA_DELETE', entityType: 'ProductMedia', entityId: mediaId },
    });
    return { deleted: true };
  }

  async listCategories() {
    return this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameFa: 'asc' }],
      include: { _count: { select: { products: { where: { deletedAt: null } } } } },
    });
  }

  async createCategory(adminId: string, dto: AdminCreateCategoryDto) {
    const slug = dto.slug?.trim() || toFinglishSlug(dto.nameFa);
    const cat = await this.prisma.category.create({
      data: {
        nameFa: dto.nameFa.trim(),
        nameEn: dto.nameEn?.trim() || null,
        nameAr: dto.nameAr?.trim() || null,
        slug,
        descriptionFa: dto.descriptionFa?.trim() || null,
        descriptionEn: dto.descriptionEn?.trim() || null,
        iconKey: dto.iconKey?.trim() || 'package',
        sortOrder: dto.sortOrder ?? 10,
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'CATEGORY_CREATE', entityType: 'Category', entityId: cat.id },
    });
    return cat;
  }

  async updateCategory(adminId: string, id: string, dto: AdminUpdateCategoryDto) {
    const cat = await this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.nameFa !== undefined ? { nameFa: dto.nameFa.trim() } : {}),
        ...(dto.nameEn !== undefined ? { nameEn: dto.nameEn?.trim() || null } : {}),
        ...(dto.slug !== undefined ? { slug: dto.slug.trim() } : {}),
        ...(dto.descriptionFa !== undefined ? { descriptionFa: dto.descriptionFa?.trim() || null } : {}),
        ...(dto.descriptionEn !== undefined ? { descriptionEn: dto.descriptionEn?.trim() || null } : {}),
        ...(dto.iconKey !== undefined ? { iconKey: dto.iconKey?.trim() || 'package' } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'CATEGORY_UPDATE', entityType: 'Category', entityId: id },
    });
    return cat;
  }

  async deleteCategory(adminId: string, id: string) {
    const count = await this.prisma.product.count({ where: { categoryId: id, deletedAt: null } });
    if (count > 0) {
      throw new BadRequestException('این دسته‌بندی دارای محصول فعال است. ابتدا محصولات آن را به دسته‌ی دیگر منتقل کنید.');
    }
    await this.prisma.category.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'CATEGORY_DELETE', entityType: 'Category', entityId: id },
    });
    return { deleted: true };
  }

  async listBanners() {
    return this.prisma.banner.findMany({ orderBy: [{ slot: 'asc' }, { sortOrder: 'asc' }] });
  }

  async createBanner(
    adminId: string,
    dto: { slot: BannerSlot; titleFa: string; subtitleFa?: string; targetUrl?: string; imageUrl?: string },
  ) {
    const b = await this.prisma.banner.create({
      data: {
        slot: dto.slot,
        titleFa: dto.titleFa.trim(),
        subtitleFa: dto.subtitleFa?.trim() || null,
        targetUrl: dto.targetUrl?.trim() || null,
        imageUrl: dto.imageUrl?.trim() || null,
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BANNER_CREATE', entityType: 'Banner', entityId: b.id },
    });
    return b;
  }

  async deleteBanner(adminId: string, id: string) {
    await this.prisma.banner.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BANNER_DELETE', entityType: 'Banner', entityId: id },
    });
    return { deleted: true };
  }

  async listCoupons() {
    return this.prisma.discountCoupon.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createCoupon(
    adminId: string,
    dto: { code: string; type: DiscountType; value: number; maxDiscountToman?: number; maxUses?: number },
  ) {
    const c = await this.prisma.discountCoupon.create({
      data: {
        code: dto.code.trim().toUpperCase(),
        type: dto.type,
        value: BigInt(dto.value),
        maxDiscountToman: dto.maxDiscountToman ? BigInt(dto.maxDiscountToman) : null,
        maxUses: dto.maxUses ?? null,
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'COUPON_CREATE', entityType: 'DiscountCoupon', entityId: c.id },
    });
    return c;
  }

  async listAuditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 60,
      include: { actor: { select: { fullName: true, phone: true } } },
    });
  }

  async exportOrdersCsv(): Promise<string> {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 1000,
      include: {
        user: { select: { fullName: true, phone: true } },
        items: { select: { partNumber: true, quantity: true } },
      },
    });
    const header = ['شماره سفارش', 'نام مشتری', 'موبایل', 'وضعیت', 'اقلام (کد فنی)', 'مبلغ کل (تومان)', 'بارنامه', 'تاریخ'];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.user.fullName,
      o.user.phone,
      o.status,
      o.items.map((i) => `${i.partNumber}x${i.quantity}`).join(' | '),
      String(o.subtotalToman - o.discountToman + o.shippingCostToman),
      o.trackingCode || '',
      o.createdAt.toISOString(),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    return `\uFEFF${csv}`;
  }

  // ==================== SITE SETTINGS CMS ====================
  async getSiteSettings() {
    const rows = await this.prisma.siteSetting.findMany();
    const raw: Record<string, unknown> = {};
    for (const r of rows) raw[r.key] = r.value;
    return mergeSiteSettings(raw);
  }

  async updateSiteSetting(adminId: string, key: string, value: unknown) {
    let sanitizedValue = value;
    // Security Lock: Developer credit in footer is permanently locked and cannot be altered via API
    if (key === 'footer' && value && typeof value === 'object' && !Array.isArray(value)) {
      const rest = { ...(value as Record<string, unknown>) };
      delete rest.developerCreditFa;
      delete rest.developerCreditEn;
      sanitizedValue = rest;
    }
    const saved = await this.prisma.siteSetting.upsert({
      where: { key },
      update: { value: sanitizedValue as Prisma.InputJsonValue },
      create: { key, value: sanitizedValue as Prisma.InputJsonValue },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'SETTING_UPDATE', entityType: 'SiteSetting', entityId: key },
    });
    return saved;
  }

  // ==================== BLOG CMS (AVINA / WORDPRESS STYLE) ====================
  async listBlogCategories() {
    return this.prisma.blogCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameFa: 'asc' }],
      include: { _count: { select: { posts: true } } },
    });
  }

  async createBlogCategory(
    adminId: string,
    dto: { nameFa: string; nameEn?: string; slug?: string; descriptionFa?: string; sortOrder?: number },
  ) {
    const cat = await this.prisma.blogCategory.create({
      data: {
        nameFa: dto.nameFa.trim(),
        nameEn: dto.nameEn?.trim() || null,
        slug: dto.slug?.trim() || toFinglishSlug(dto.nameFa),
        descriptionFa: dto.descriptionFa?.trim() || null,
        sortOrder: dto.sortOrder ?? 10,
      },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BLOG_CATEGORY_CREATE', entityType: 'BlogCategory', entityId: cat.id },
    });
    return cat;
  }

  async deleteBlogCategory(adminId: string, id: string) {
    await this.prisma.blogCategory.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BLOG_CATEGORY_DELETE', entityType: 'BlogCategory', entityId: id },
    });
    return { deleted: true };
  }

  async listBlogPosts() {
    return this.prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: { select: { id: true, nameFa: true, slug: true } } },
    });
  }

  async createBlogPost(
    adminId: string,
    dto: {
      categoryId?: string | null;
      titleFa: string;
      titleEn?: string;
      slug?: string;
      excerptFa?: string;
      excerptEn?: string;
      bodyFa: string;
      bodyEn?: string;
      coverImageUrl?: string;
      coverImageAlt?: string;
      focusKeyword?: string;
      tags?: string[];
      seoTitleFa?: string;
      seoDescFa?: string;
      isPublished?: boolean;
    },
  ) {
    const slug = dto.slug?.trim() || toFinglishSlug(dto.titleFa);
    const post = await this.prisma.blogPost.create({
      data: {
        categoryId: dto.categoryId || null,
        slug,
        titleFa: dto.titleFa.trim(),
        titleEn: dto.titleEn?.trim() || null,
        excerptFa: dto.excerptFa?.trim() || null,
        excerptEn: dto.excerptEn?.trim() || null,
        bodyFa: dto.bodyFa.trim(),
        bodyEn: dto.bodyEn?.trim() || null,
        coverImageUrl: dto.coverImageUrl?.trim() || null,
        coverImageAlt: dto.coverImageAlt?.trim() || null,
        focusKeyword: dto.focusKeyword?.trim() || null,
        tags: dto.tags ?? [],
        seoTitleFa: dto.seoTitleFa?.trim() || dto.titleFa.trim(),
        seoDescFa: dto.seoDescFa?.trim() || dto.excerptFa?.trim() || null,
        isPublished: dto.isPublished ?? true,
        publishedAt: dto.isPublished !== false ? new Date() : null,
      },
      include: { category: { select: { id: true, nameFa: true, slug: true } } },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BLOG_POST_CREATE', entityType: 'BlogPost', entityId: post.id },
    });
    return post;
  }

  async updateBlogPost(
    adminId: string,
    id: string,
    dto: {
      categoryId?: string | null;
      titleFa?: string;
      titleEn?: string | null;
      slug?: string;
      excerptFa?: string | null;
      excerptEn?: string | null;
      bodyFa?: string;
      bodyEn?: string | null;
      coverImageUrl?: string | null;
      coverImageAlt?: string | null;
      focusKeyword?: string | null;
      tags?: string[];
      seoTitleFa?: string | null;
      seoDescFa?: string | null;
      isPublished?: boolean;
    },
  ) {
    const post = await this.prisma.blogPost.update({
      where: { id },
      data: {
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId || null } : {}),
        ...(dto.titleFa !== undefined ? { titleFa: dto.titleFa.trim() } : {}),
        ...(dto.titleEn !== undefined ? { titleEn: dto.titleEn?.trim() || null } : {}),
        ...(dto.slug !== undefined ? { slug: dto.slug.trim() } : {}),
        ...(dto.excerptFa !== undefined ? { excerptFa: dto.excerptFa?.trim() || null } : {}),
        ...(dto.excerptEn !== undefined ? { excerptEn: dto.excerptEn?.trim() || null } : {}),
        ...(dto.bodyFa !== undefined ? { bodyFa: dto.bodyFa.trim() } : {}),
        ...(dto.bodyEn !== undefined ? { bodyEn: dto.bodyEn?.trim() || null } : {}),
        ...(dto.coverImageUrl !== undefined ? { coverImageUrl: dto.coverImageUrl?.trim() || null } : {}),
        ...(dto.coverImageAlt !== undefined ? { coverImageAlt: dto.coverImageAlt?.trim() || null } : {}),
        ...(dto.focusKeyword !== undefined ? { focusKeyword: dto.focusKeyword?.trim() || null } : {}),
        ...(dto.tags !== undefined ? { tags: dto.tags } : {}),
        ...(dto.seoTitleFa !== undefined ? { seoTitleFa: dto.seoTitleFa?.trim() || null } : {}),
        ...(dto.seoDescFa !== undefined ? { seoDescFa: dto.seoDescFa?.trim() || null } : {}),
        ...(dto.isPublished !== undefined
          ? { isPublished: dto.isPublished, publishedAt: dto.isPublished ? new Date() : null }
          : {}),
      },
      include: { category: { select: { id: true, nameFa: true, slug: true } } },
    });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BLOG_POST_UPDATE', entityType: 'BlogPost', entityId: id },
    });
    return post;
  }

  async deleteBlogPost(adminId: string, id: string) {
    await this.prisma.blogPost.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: { actorUserId: adminId, action: 'BLOG_POST_DELETE', entityType: 'BlogPost', entityId: id },
    });
    return { deleted: true };
  }

  // ==================== COOPERATION / PARTNER APPLICATIONS ====================
  async listPartnerApplications() {
    return this.prisma.partnerApplication.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async reviewPartnerApplication(
    adminId: string,
    id: string,
    dto: { status: PartnerAppStatus; adminNote?: string },
  ) {
    const app = await this.prisma.partnerApplication.update({
      where: { id },
      data: { status: dto.status, adminNote: dto.adminNote?.trim() || null },
    });

    const userWhere = app.userId ? { id: app.userId } : { phone: app.phone };
    const matchedUser = await this.prisma.user.findFirst({ where: userWhere });
    if (matchedUser) {
      await this.prisma.user.update({
        where: { id: matchedUser.id },
        data: {
          role: dto.status === PartnerAppStatus.APPROVED ? UserRole.PARTNER : UserRole.CUSTOMER,
          isPartnerApproved: dto.status === PartnerAppStatus.APPROVED,
          partnerCompanyName: app.companyName || matchedUser.partnerCompanyName,
        },
      });
    }

    await this.prisma.auditLog.create({
      data: {
        actorUserId: adminId,
        action: 'COOPERATION_REVIEW',
        entityType: 'PartnerApplication',
        entityId: id,
        afterJson: { status: dto.status },
      },
    });
    return app;
  }
}
