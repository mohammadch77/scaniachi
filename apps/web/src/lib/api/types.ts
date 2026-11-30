import type { FxRatesSnapshot } from '@scaniachi/shared';

export interface CategoryDto {
  id: string;
  slug: string;
  nameFa: string;
  nameAr?: string | null;
  descriptionFa?: string | null;
  descriptionAr?: string | null;
  iconKey?: string | null;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  _count?: { products: number };
}

export interface ProductMediaDto {
  id: string;
  type: 'IMAGE' | 'VIDEO';
  url: string;
  thumbnailUrl?: string | null;
  altFa?: string | null;
}

export interface ProductDto {
  id: string;
  slug: string;
  sku: string;
  partNumber: string;
  titleFa: string;
  titleAr?: string | null;
  shortDescFa?: string | null;
  descriptionFa: string;
  descriptionAr?: string | null;
  condition: string;
  warrantyFa?: string | null;
  warrantyAr?: string | null;
  compatibleModels: string[];
  specsJson?: Record<string, string> | null;
  priceToman: number;
  compareAtPriceToman?: number | null;
  partnerPriceToman?: number | null;
  stockQty: number;
  isFeatured: boolean;
  hasVideo: boolean;
  seoTitleFa?: string | null;
  seoDescFa?: string | null;
  category?: { slug: string; nameFa: string; nameAr?: string | null };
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

export interface BootstrapPayload {
  fx: FxRatesSnapshot & { updatedAt: string };
  categories: CategoryDto[];
  featuredProducts: ProductDto[];
}
