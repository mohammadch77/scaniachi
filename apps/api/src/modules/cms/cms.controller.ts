import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Controller('cms')
export class CmsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('blog')
  listBlog() {
    return this.prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
      take: 30,
      select: {
        id: true,
        slug: true,
        titleFa: true,
        excerptFa: true,
        coverImageUrl: true,
        publishedAt: true,
      },
    });
  }

  @Get('blog/:slug')
  async getBlogPost(@Param('slug') slug: string) {
    const post = await this.prisma.blogPost.findFirst({ where: { slug, isPublished: true } });
    if (!post) throw new NotFoundException('مقاله‌ی مورد نظر یافت نشد.');
    return post;
  }
}
