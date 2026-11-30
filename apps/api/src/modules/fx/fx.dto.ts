import { IsBoolean, IsEnum, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { CurrencyCode } from '@prisma/client';

export class UpdateFxRateDto {
  @IsEnum(CurrencyCode)
  currency: CurrencyCode; // USD | IQD

  @IsNumber()
  @Min(1, { message: 'نرخ ارز باید عددی مثبت باشد.' })
  rateToman: number;

  @IsOptional()
  @IsBoolean()
  force?: boolean; // Admin explicit override when legitimate market jump > maxJumpPct

  @IsOptional()
  @IsBoolean()
  lockManual?: boolean;
}

export class UpdateFxGuardDto {
  @IsEnum(CurrencyCode)
  currency: CurrencyCode;

  @IsOptional()
  @IsBoolean()
  isManualLocked?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  maxJumpPct?: number;
}
