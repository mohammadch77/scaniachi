import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CurrencyCode, PaymentMethod } from '@prisma/client';

export class CheckoutItemDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  @Max(50)
  quantity: number;
}

export class ShippingAddressInputDto {
  @IsString()
  @Length(2, 140)
  recipientName: string;

  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/)
  recipientPhone: string;

  @IsString()
  @Length(2, 80)
  province: string;

  @IsString()
  @Length(2, 80)
  city: string;

  @IsString()
  @Length(5, 500)
  fullAddress: string;

  @IsOptional()
  @IsString()
  @Length(0, 120)
  preferredCarrier?: string;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CheckoutItemDto)
  items: CheckoutItemDto[];

  @IsString()
  shippingMethodCode: string;

  @ValidateNested()
  @Type(() => ShippingAddressInputDto)
  address: ShippingAddressInputDto;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsInt()
  @Min(0)
  walletUseAmountToman?: number; // Used when paymentMethod === HYBRID

  @IsOptional()
  @IsEnum(CurrencyCode)
  displayCurrency?: CurrencyCode;

  @IsOptional()
  @IsString()
  @Length(2, 40)
  couponCode?: string;

  @IsOptional()
  @IsString()
  @Length(0, 600)
  customerNote?: string;
}

export class ValidateCouponDto {
  @IsString()
  @Length(2, 40)
  code: string;

  @IsInt()
  @Min(1)
  subtotalToman: number;
}
