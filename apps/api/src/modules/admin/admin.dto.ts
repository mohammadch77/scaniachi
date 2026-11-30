import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Min,
} from 'class-validator';
import { CurrencyCode, MissingPartStatus, OrderStatus, PartCondition, UserRole } from '@prisma/client';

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
  titleAr?: string;

  @IsOptional()
  @IsString()
  @Length(0, 180)
  slug?: string; // Auto-generated in Finglish if omitted

  @IsString()
  @Length(5, 5000)
  descriptionFa: string;

  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @IsOptional()
  @IsEnum(PartCondition)
  condition?: PartCondition;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  compatibleModels?: string[];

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
  compareAtPriceToman?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  partnerPriceToman?: number;

  @IsInt()
  @Min(0)
  stockQty: number;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsBoolean()
  hasVideo?: boolean;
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
