import type { FxRatesSnapshot } from '@scaniachi/shared';
import type { SiteSettingsMap } from '@/lib/site-settings';

export interface CategoryDto {
  id: string;
  slug: string;
  nameFa: string;
  nameEn?: string | null;
  nameAr?: string | null;
  descriptionFa?: string | null;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  iconKey?: string | null;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  products?: Array<{
    id: string;
    slug: string;
    titleFa: string;
    titleEn?: string | null;
    partNumber: string;
    priceToman?: number;
    stockQty: number;
    media?: Array<{ url: string; altFa?: string | null }>;
  }>;
  _count?: { products: number };
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface ProductMediaDto {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  thumbnailUrl?: string | null;
  altFa?: string | null;
  isPrimary?: boolean;
}

export interface ProductDto {
  id: string;
  slug: string;
  sku: string;
  partNumber: string;
  titleFa: string;
  titleEn?: string | null;
  titleAr?: string | null;
  shortDescFa?: string | null;
  shortDescEn?: string | null;
  descriptionFa: string;
  descriptionEn?: string | null;
  descriptionAr?: string | null;
  condition: string;
  warrantyFa?: string | null;
  warrantyEn?: string | null;
  warrantyAr?: string | null;
  compatibleModels: string[];
  tags?: string[];
  tagsEn?: string[];
  specsJson?: Record<string, string> | null;
  specsEnJson?: Record<string, string> | null;
  faqsJson?: ProductFaqItem[] | null;
  faqsEnJson?: ProductFaqItem[] | null;
  priceToman: number;
  compareAtPriceToman?: number | null;
  partnerPriceToman?: number | null;
  stockQty: number;
  isActive?: boolean;
  isFeatured: boolean;
  hasVideo: boolean;
  focusKeyword?: string | null;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  categoryId?: string;
  category?: { id?: string; slug: string; nameFa: string; nameEn?: string | null; nameAr?: string | null };
  media?: ProductMediaDto[];
  reviews?: Array<{
    id: string;
    rating: number;
    comment: string;
    adminReply?: string | null;
    createdAt: string;
    user: { fullName: string; role: string };
  }>;
}

export interface BlogPostSummaryDto {
  id: string;
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  excerptFa?: string | null;
  excerptEn?: string | null;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  publishedAt?: string | null;
  category?: { slug: string; nameFa: string; nameEn?: string | null } | null;
}

export interface BootstrapPayload {
  fx: FxRatesSnapshot & { updatedAt: string };
  categories: CategoryDto[];
  featuredProducts: ProductDto[];
  siteSettings?: SiteSettingsMap;
  latestBlogPosts?: BlogPostSummaryDto[];
}
