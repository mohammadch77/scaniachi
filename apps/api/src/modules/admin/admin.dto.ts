import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CurrencyCode, MissingPartStatus, OrderStatus, PartCondition, UserRole } from '@prisma/client';

export class ProductFaqItemDto {
  @IsString()
  @Length(2, 300)
  question: string;

  @IsString()
  @Length(2, 1500)
  answer: string;
}

export class AdminCreateProductDto {
  @IsUUID()
  categoryId: string;

  @IsString()
  @Length(2, 64)
  partNumber: string;

  @IsString()
  @Length(3, 220)
  titleFa: string;

  @IsOptional()
  @IsString()
  @Length(0, 220)
  titleEn?: string;

  @IsOptional()
  @IsString()
  @Length(0, 220)
  titleAr?: string;

  @IsOptional()
  @IsString()
  @Length(0, 180)
  slug?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  shortDescFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  shortDescEn?: string;

  @IsString()
  @Length(5, 8000)
  descriptionFa: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @IsOptional()
  @IsEnum(PartCondition)
  condition?: PartCondition;

  @IsOptional()
  @IsString()
  @Length(0, 160)
  warrantyFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 160)
  warrantyEn?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  compatibleModels?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagsEn?: string[];

  @IsOptional()
  @IsObject()
  specsJson?: Record<string, string>;

  @IsOptional()
  @IsObject()
  specsEnJson?: Record<string, string>;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductFaqItemDto)
  faqsJson?: ProductFaqItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductFaqItemDto)
  faqsEnJson?: ProductFaqItemDto[];

  @IsOptional()
  @IsString()
  @Length(0, 140)
  focusKeyword?: string;

  @IsOptional()
  @IsString()
  @Length(0, 180)
  seoTitleFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 320)
  seoDescFa?: string;

  @IsEnum(CurrencyCode)
  pricingCurrency: CurrencyCode;

  @IsNumber()
  @Min(0)
  basePriceAmount: number;

  @IsInt()
  @Min(0)
  priceToman: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  compareAtPriceToman?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  partnerPriceToman?: number | null;

  @IsInt()
  @Min(0)
  stockQty: number;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean()
  hasVideo?: boolean;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  featuredImageUrl?: string;

  @IsOptional()
  @IsString()
  @Length(0, 220)
  featuredImageAlt?: string;
}

export class AdminUpdateProductDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  @Length(2, 64)
  partNumber?: string;

  @IsOptional()
  @IsString()
  @Length(3, 220)
  titleFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 220)
  titleEn?: string | null;

  @IsOptional()
  @IsString()
  @Length(2, 180)
  slug?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  shortDescFa?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  shortDescEn?: string | null;

  @IsOptional()
  @IsString()
  @Length(5, 8000)
  descriptionFa?: string;

  @IsOptional()
  @IsString()
  descriptionEn?: string | null;

  @IsOptional()
  @IsEnum(PartCondition)
  condition?: PartCondition;

  @IsOptional()
  @IsString()
  @Length(0, 160)
  warrantyFa?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 160)
  warrantyEn?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  compatibleModels?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagsEn?: string[];

  @IsOptional()
  @IsObject()
  specsJson?: Record<string, string> | null;

  @IsOptional()
  @IsObject()
  specsEnJson?: Record<string, string> | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductFaqItemDto)
  faqsJson?: ProductFaqItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductFaqItemDto)
  faqsEnJson?: ProductFaqItemDto[];

  @IsOptional()
  @IsString()
  @Length(0, 140)
  focusKeyword?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 180)
  seoTitleFa?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 320)
  seoDescFa?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  priceToman?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  compareAtPriceToman?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  partnerPriceToman?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  stockQty?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean()
  hasVideo?: boolean;
}

export class AdminCreateCategoryDto {
  @IsString()
  @Length(2, 120)
  nameFa: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  nameEn?: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  nameAr?: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  slug?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  descriptionFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  descriptionEn?: string;

  @IsOptional()
  @IsString()
  @Length(0, 60)
  iconKey?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class AdminUpdateCategoryDto {
  @IsOptional()
  @IsString()
  @Length(2, 120)
  nameFa?: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  nameEn?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  slug?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  descriptionFa?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  descriptionEn?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 60)
  iconKey?: string | null;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class AdminUpdateOrderDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @IsOptional()
  @IsString()
  @Length(0, 100)
  trackingCode?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  adminNote?: string;
}

export class AdminUpdateUserPartnerDto {
  @IsEnum(UserRole)
  role: UserRole;

  @IsBoolean()
  isPartnerApproved: boolean;

  @IsOptional()
  @IsString()
  @Length(0, 160)
  partnerCompanyName?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  partnerCreditLimit?: number;

  @IsOptional()
  @IsBoolean()
  isBlocked?: boolean;
}

export class AdminUpdateMissingPartDto {
  @IsEnum(MissingPartStatus)
  status: MissingPartStatus;

  @IsOptional()
  @IsString()
  @Length(0, 600)
  adminNote?: string;
}
