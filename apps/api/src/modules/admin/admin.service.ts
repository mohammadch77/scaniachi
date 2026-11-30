import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, PartCondition } from '@prisma/client';
import { toFinglishSlug } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import {
  AdminCreateProductDto,
  AdminUpdateMissingPartDto,
  AdminUpdateOrderDto,
  AdminUpdateUserPartnerDto,
} from './admin.dto';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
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
    const sku = `SC-${dto.partNumber.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;

    const product = await this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        slug,
        sku,
        partNumber: dto.partNumber.trim(),
        titleFa: dto.titleFa.trim(),
        titleAr: dto.titleAr?.trim() || null,
        descriptionFa: dto.descriptionFa.trim(),
        descriptionAr: dto.descriptionAr?.trim() || null,
        condition: dto.condition ?? PartCondition.GENUINE_USED_EU,
        compatibleModels: dto.compatibleModels ?? [],
        pricingCurrency: dto.pricingCurrency,
        basePriceAmount: dto.basePriceAmount,
        priceToman: BigInt(dto.priceToman),
        compareAtPriceToman: dto.compareAtPriceToman ? BigInt(dto.compareAtPriceToman) : null,
        partnerPriceToman: dto.partnerPriceToman ? BigInt(dto.partnerPriceToman) : null,
        stockQty: dto.stockQty,
        isFeatured: dto.isFeatured ?? false,
        hasVideo: dto.hasVideo ?? false,
        seoTitleFa: `خرید ${dto.titleFa.trim()} کد ${dto.partNumber.trim()} | اسکانیاچی`,
        publishedAt: new Date(),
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
      take: 100,
      include: {
        user: { select: { fullName: true, phone: true, isPartnerApproved: true } },
        shippingMethod: { select: { titleFa: true } },
        items: true,
      },
    });
  }

  async updateOrderStatus(adminId: string, orderId: string, dto: AdminUpdateOrderDto) {
    const existing = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: { select: { telegramChatId: true } } },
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

    return updated;
  }

  async listUsers() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 150,
      select: {
        id: true,
        phone: true,
        fullName: true,
        role: true,
        isPartnerApproved: true,
        partnerCompanyName: true,
        partnerCreditLimit: true,
        loyaltyPoints: true,
        isBlocked: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    });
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

  /**
   * Generates UTF-8 BOM CSV (opens seamlessly in Persian Microsoft Excel!) for sales & customer reports.
   */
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
}
