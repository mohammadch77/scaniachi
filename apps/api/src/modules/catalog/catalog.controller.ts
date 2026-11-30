import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { PartCondition } from '@prisma/client';
import { CatalogService } from './catalog.service';
import { AuthUserPayload, CurrentUser, OptionalJwtAuthGuard } from '../../common/guards/auth.guards';

@Controller('catalog')
@UseGuards(OptionalJwtAuthGuard)
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('bootstrap')
  bootstrap(@CurrentUser() user?: AuthUserPayload) {
    return this.catalog.getBootstrap(user);
  }

  @Get('categories/:slug')
  category(@Param('slug') slug: string) {
    return this.catalog.getCategoryBySlug(slug);
  }

  @Get('products')
  products(
    @CurrentUser() user: AuthUserPayload | undefined,
    @Query('category') categorySlug?: string,
    @Query('q') q?: string,
    @Query('condition') condition?: PartCondition,
    @Query('inStock') inStock?: string,
    @Query('hasVideo') hasVideo?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sort') sort?: 'newest' | 'popular' | 'price_asc' | 'price_desc' | 'discount',
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.catalog.listProducts(
      {
        categorySlug,
        q,
        condition,
        inStock: inStock === 'true',
        hasVideo: hasVideo === 'true',
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        sort,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
      },
      user,
    );
  }

  @Get('search/suggest')
  suggest(@Query('q') q = '') {
    return this.catalog.searchSuggest(q);
  }

  @Get('products/:slug')
  product(@Param('slug') slug: string, @CurrentUser() user?: AuthUserPayload) {
    return this.catalog.getProductBySlug(slug, user);
  }

  @Get('sitemap')
  sitemap() {
    return this.catalog.getSitemapEntries();
  }
}
