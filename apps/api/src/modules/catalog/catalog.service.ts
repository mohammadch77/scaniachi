import { Injectable, NotFoundException } from '@nestjs/common';
import { CurrencyCode, PartCondition, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload } from '../../common/guards/auth.guards';
import { mergeSiteSettings, sanitizePublicSettings } from '../cms/default-settings';

export interface ProductQueryParams {
  categorySlug?: string;
  q?: string;
  condition?: PartCondition;
  inStock?: boolean;
  hasVideo?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'popular' | 'price_asc' | 'price_desc' | 'discount';
  page?: number;
  limit?: number;
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  private canSeePartnerPrice(user?: AuthUserPayload): boolean {
    if (!user) return false;
    return user.role === UserRole.ADMIN || (user.role === UserRole.PARTNER && user.isPartnerApproved);
  }

  private sanitizeProduct<T extends { partnerPriceToman?: bigint | null }>(
    product: T,
    showPartner: boolean,
  ): T {
    if (showPartner) return product;
    return { ...product, partnerPriceToman: null };
  }

  async getFxSnapshot() {
    const rates = await this.prisma.exchangeRate.findMany();
    const usd = rates.find((r) => r.currency === CurrencyCode.USD);
    const iqd = rates.find((r) => r.currency === CurrencyCode.IQD);
    return {
      USD: usd ? Number(usd.rateToman) : 68500,
      IQD: iqd ? Number(iqd.rateToman) : 52,
      updatedAt: usd?.updatedAt ?? new Date(),
    };
  }

  async getBootstrap(user?: AuthUserPayload) {
    const showPartner = this.canSeePartnerPrice(user);
    const now = new Date();
    const [categories, featuredProducts, banners, flashSales, fx, settingRows, latestBlogPosts] = await Promise.all([
      this.prisma.category.findMany({
        where: { isActive: true, deletedAt: null, parentId: null },
        orderBy: { sortOrder: 'asc' },
        include: {
          children: { where: { isActive: true, deletedAt: null }, orderBy: { sortOrder: 'asc' } },
          products: {
            where: { isActive: true, deletedAt: null },
            orderBy: { createdAt: 'desc' },
            take: 6,
            select: {
              id: true,
              slug: true,
              titleFa: true,
              titleEn: true,
              partNumber: true,
              priceToman: true,
              stockQty: true,
              media: {
                where: { type: 'IMAGE' },
                orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
                take: 1,
                select: { url: true, altFa: true },
              },
            },
          },
          _count: { select: { products: { where: { isActive: true, deletedAt: null } } } },
        },
      }),
      this.prisma.product.findMany({
        where: { isActive: true, deletedAt: null, isFeatured: true },
        orderBy: { createdAt: 'desc' },
        take: 24,
        include: {
          category: { select: { slug: true, nameFa: true, nameEn: true, nameAr: true } },
          media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 3 },
        },
      }),
      this.prisma.banner.findMany({
        where: {
          isActive: true,
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
          ],
        },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.flashSale.findMany({
        where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
        include: { items: { include: { product: { include: { media: { take: 1 } } } } } },
        take: 1,
      }),
      this.getFxSnapshot(),
      this.prisma.siteSetting.findMany(),
      this.prisma.blogPost.findMany({
        where: { isPublished: true },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: 4,
        select: {
          id: true,
          slug: true,
          titleFa: true,
          titleEn: true,
          excerptFa: true,
          excerptEn: true,
          coverImageUrl: true,
          coverImageAlt: true,
          publishedAt: true,
          category: { select: { slug: true, nameFa: true, nameEn: true } },
        },
      }),
    ]);

    const rawSettings: Record<string, unknown> = {};
    for (const row of settingRows) {
      rawSettings[row.key] = row.value;
    }
    const siteSettings = sanitizePublicSettings(mergeSiteSettings(rawSettings));

    return {
      fx,
      categories,
      featuredProducts: featuredProducts.map((p) => this.sanitizeProduct(p, showPartner)),
      banners,
      activeFlashSale: flashSales[0] ?? null,
      siteSettings,
      latestBlogPosts,
    };
  }

  async listProducts(params: ProductQueryParams, user?: AuthUserPayload) {
    const showPartner = this.canSeePartnerPrice(user);
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(48, Math.max(1, params.limit || 12));
    const where: Prisma.ProductWhereInput = { isActive: true, deletedAt: null };

    if (params.categorySlug) {
      where.category = { slug: params.categorySlug, isActive: true, deletedAt: null };
    }
    if (params.condition) where.condition = params.condition;
    if (params.inStock) where.stockQty = { gt: 0 };
    if (params.hasVideo) where.hasVideo = true;
    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.priceToman = {
        ...(params.minPrice !== undefined ? { gte: BigInt(params.minPrice) } : {}),
        ...(params.maxPrice !== undefined ? { lte: BigInt(params.maxPrice) } : {}),
      };
    }
    if (params.q?.trim()) {
      const q = params.q.trim();
      where.OR = [
        { partNumber: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { titleFa: { contains: q, mode: 'insensitive' } },
        { titleEn: { contains: q, mode: 'insensitive' } },
        { titleAr: { contains: q, mode: 'insensitive' } },
        { focusKeyword: { contains: q, mode: 'insensitive' } },
        { tags: { has: q } },
        { compatibleModels: { has: q.toUpperCase() } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    switch (params.sort) {
      case 'popular':
        orderBy = { soldCount: 'desc' };
        break;
      case 'price_asc':
        orderBy = { priceToman: 'asc' };
        break;
      case 'price_desc':
        orderBy = { priceToman: 'desc' };
        break;
      case 'discount':
        where.compareAtPriceToman = { not: null };
        orderBy = { createdAt: 'desc' };
        break;
    }

    const [total, items, fx] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { slug: true, nameFa: true, nameEn: true, nameAr: true } },
          media: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        },
      }),
      this.getFxSnapshot(),
    ]);

    return {
      fx,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      items: items.map((p) => this.sanitizeProduct(p, showPartner)),
    };
  }

  async searchSuggest(q: string) {
    const term = q.trim();
    if (term.length < 2) return { items: [] };
    const items = await this.prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        OR: [
          { partNumber: { contains: term, mode: 'insensitive' } },
          { titleFa: { contains: term, mode: 'insensitive' } },
          { titleEn: { contains: term, mode: 'insensitive' } },
          { titleAr: { contains: term, mode: 'insensitive' } },
          { compatibleModels: { has: term.toUpperCase() } },
        ],
      },
      take: 7,
      select: {
        slug: true,
        titleFa: true,
        titleEn: true,
        titleAr: true,
        partNumber: true,
        priceToman: true,
        stockQty: true,
      },
    });
    return { items };
  }

  async getProductBySlug(slug: string, user?: AuthUserPayload) {
    const showPartner = this.canSeePartnerPrice(user);
    const product = await this.prisma.product.findFirst({
      where: { slug, isActive: true, deletedAt: null },
      include: {
        category: true,
        media: { orderBy: { sortOrder: 'asc' } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: { user: { select: { fullName: true, role: true } } },
        },
      },
    });
    if (!product) throw new NotFoundException('قطعه‌ی مورد نظر یافت نشد.');

    // Non-blocking view increment
    this.prisma.product
      .update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => undefined);

    const [related, fx] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          categoryId: product.categoryId,
          id: { not: product.id },
          isActive: true,
          deletedAt: null,
        },
        take: 4,
        include: { media: { orderBy: { sortOrder: 'asc' }, take: 1 } },
      }),
      this.getFxSnapshot(),
    ]);

    return {
      fx,
      product: this.sanitizeProduct(product, showPartner),
      related: related.map((p) => this.sanitizeProduct(p, showPartner)),
    };
  }

  async getCategoryBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({
      where: { slug, isActive: true, deletedAt: null },
      include: {
        children: { where: { isActive: true, deletedAt: null }, orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!category) throw new NotFoundException('دسته‌بندی مورد نظر یافت نشد.');
    return category;
  }

  async getSitemapEntries() {
    const [categories, products, posts] = await Promise.all([
      this.prisma.category.findMany({
        where: { isActive: true, deletedAt: null },
        select: { slug: true, updatedAt: true },
      }),
      this.prisma.product.findMany({
        where: { isActive: true, deletedAt: null },
        select: { slug: true, updatedAt: true },
      }),
      this.prisma.blogPost.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);
    return { categories, products, posts };
  }
}
