import { IsEnum, IsOptional, IsString, Length, Matches } from 'class-validator';
import { OtpPurpose } from '@prisma/client';

export class RequestOtpDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل معتبر ایران وارد کنید (مثلاً 09153441442).' })
  phone: string;

  @IsOptional()
  @IsEnum(OtpPurpose)
  purpose?: OtpPurpose;
}

export class VerifyOtpDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل نامعتبر است.' })
  phone: string;

  @IsString()
  @Length(6, 6, { message: 'کد تایید باید ۶ رقم باشد.' })
  code: string;

  @IsOptional()
  @IsString()
  @Length(2, 120, { message: 'نام باید بین ۲ تا ۱۲۰ کاراکتر باشد.' })
  fullName?: string;

  @IsOptional()
  @IsString()
  @Length(6, 100, { message: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' })
  password?: string;
}

export class PasswordLoginDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل نامعتبر است.' })
  phone: string;

  @IsString()
  @Length(6, 100, { message: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' })
  password: string;
}

export class ResetPasswordDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل نامعتبر است.' })
  phone: string;

  @IsString()
  @Length(6, 6, { message: 'کد تایید پیامکی باید ۶ رقم باشد.' })
  code: string;

  @IsString()
  @Length(6, 100, { message: 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد.' })
  newPassword: string;
}
