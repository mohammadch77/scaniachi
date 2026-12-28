import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Length, Matches, Max, Min } from 'class-validator';
import { WalletTxType, WithdrawalStatus } from '@prisma/client';

export class RequestDepositDto {
  @IsInt()
  @Min(100000, { message: 'حداقل مبلغ شارژ کیف پول ۱۰۰٬۰۰۰ تومان است.' })
  @Max(500000000)
  amountToman: number;
}

export class RequestWithdrawalDto {
  @IsInt()
  @Min(200000, { message: 'حداقل مبلغ برداشت ۲۰۰٬۰۰۰ تومان است.' })
  @Max(500000000)
  amountToman: number;

  @IsString()
  @Matches(/^IR\d{24}$/, { message: 'شماره شبا باید با IR شروع شده و دقیقاً ۲۴ رقم داشته باشد.' })
  iban: string;

  @IsString()
  @Length(3, 140)
  accountHolder: string;
}

export class SubmitWalletCardToCardDto {
  @IsInt()
  @Min(100000, { message: 'حداقل مبلغ شارژ کیف پول ۱۰۰٬۰۰۰ تومان است.' })
  @Max(500000000)
  amountToman: number;

  @IsString()
  @Length(5, 500, { message: 'تصویر رسید کارت‌به‌کارت الزامی است.' })
  receiptImageUrl: string;

  @IsString()
  @Length(4, 100, { message: 'وارد کردن ۴ رقم آخر کارت واریزی یا کد پیگیری الزامی است.' })
  refCode: string;
}

export class ReviewWalletDepositDto {
  @IsOptional()
  @IsString()
  @Length(0, 280)
  adminNote?: string;
}

export class AdminAdjustWalletDto {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsEnum(WalletTxType)
  txType?: WalletTxType;

  @IsInt()
  amountToman: number; // Positive = credit, Negative = debit

  @IsString()
  @Length(2, 280, { message: 'ثبت دلیل تغییر کیف پول (حداقل ۲ کاراکتر) الزامی است.' })
  reason: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  partnerCreditLimit?: number;
}

export class ReviewWithdrawalDto {
  @IsEnum(WithdrawalStatus)
  status: WithdrawalStatus; // APPROVED | PAID | REJECTED

  @IsOptional()
  @IsString()
  @Length(0, 100)
  bankTrackingCode?: string;

  @IsOptional()
  @IsString()
  @Length(0, 280)
  adminNote?: string;
}
