import { Body, Controller, Get, NotFoundException, Param, Post, Query, UseGuards } from '@nestjs/common';
import { normalizeIranPhone } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload, CurrentUser, JwtAuthGuard, OptionalJwtAuthGuard } from '../../common/guards/auth.guards';
import { DEFAULT_SITE_SETTINGS } from './default-settings';

@Controller('cms')
export class CmsController {
  constructor(private readonly prisma: PrismaService) {}

  async getMergedSettings() {
    const rows = await this.prisma.siteSetting.findMany();
    const map: Record<string, unknown> = { ...DEFAULT_SITE_SETTINGS };
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return map;
  }

  @Get('settings')
  getSettings() {
    return this.getMergedSettings();
  }

  @Get('blog/categories')
  listBlogCategories() {
    return this.prisma.blogCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { nameFa: 'asc' }],
      include: { _count: { select: { posts: { where: { isPublished: true } } } } },
    });
  }

  @Get('blog')
  listBlog(@Query('category') categorySlug?: string) {
    return this.prisma.blogPost.findMany({
      where: {
        isPublished: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      take: 50,
      select: {
        id: true,
        slug: true,
        titleFa: true,
        titleEn: true,
        excerptFa: true,
        excerptEn: true,
        coverImageUrl: true,
        coverImageAlt: true,
        tags: true,
        publishedAt: true,
        category: { select: { id: true, slug: true, nameFa: true, nameEn: true } },
      },
    });
  }

  @Get('blog/:slug')
  async getBlogPost(@Param('slug') slug: string) {
    const post = await this.prisma.blogPost.findFirst({
      where: { slug, isPublished: true },
      include: { category: { select: { id: true, slug: true, nameFa: true, nameEn: true } } },
    });
    if (!post) throw new NotFoundException('مقاله‌ی مورد نظر یافت نشد.');
    return post;
  }

  @Post('cooperation')
  @UseGuards(OptionalJwtAuthGuard)
  async submitCooperation(
    @CurrentUser() user: AuthUserPayload | undefined,
    @Body()
    body: {
      fullName: string;
      phone: string;
      companyName?: string;
      city?: string;
      activityType?: string;
      description?: string;
    },
  ) {
    const phone = normalizeIranPhone(body.phone);
    return this.prisma.partnerApplication.create({
      data: {
        userId: user?.sub ?? null,
        fullName: body.fullName.trim(),
        phone,
        companyName: body.companyName?.trim() || null,
        city: body.city?.trim() || null,
        activityType: body.activityType?.trim() || null,
        description: body.description?.trim() || null,
      },
    });
  }

  @Get('cooperation/my')
  @UseGuards(JwtAuthGuard)
  async myCooperation(@CurrentUser() user: AuthUserPayload) {
    const [dbUser, applications] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: user.sub },
        select: {
          id: true,
          fullName: true,
          phone: true,
          role: true,
          isPartnerApproved: true,
          partnerCompanyName: true,
        },
      }),
      this.prisma.partnerApplication.findMany({
        where: { OR: [{ userId: user.sub }, { phone: user.phone }] },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return { user: dbUser, applications };
  }
}
