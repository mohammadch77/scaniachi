import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class RequestOtpDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل معتبر ایران وارد کنید (مثلاً 09153441442).' })
  phone: string;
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
}

export class PasswordLoginDto {
  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل نامعتبر است.' })
  phone: string;

  @IsString()
  @Length(6, 100)
  password: string;
}
