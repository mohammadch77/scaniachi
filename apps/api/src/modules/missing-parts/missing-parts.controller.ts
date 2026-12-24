import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { normalizeIranPhone } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload, CurrentUser, OptionalJwtAuthGuard } from '../../common/guards/auth.guards';
import { TelegramService } from '../telegram/telegram.service';

export class CreateMissingPartDto {
  @IsString()
  @Length(2, 140)
  customerName: string;

  @IsString()
  @Matches(/^(\+?98|0)?9\d{9}$/, { message: 'شماره موبایل معتبر وارد کنید.' })
  phone: string;

  @IsString()
  @Length(2, 200)
  partName: string;

  @IsOptional()
  @IsString()
  @Length(0, 64)
  partNumber?: string;

  @IsOptional()
  @IsString()
  @Length(0, 80)
  truckModel?: string;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  description?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  imageUrl?: string;
}

@Controller('missing-parts')
export class MissingPartsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  @Post()
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async create(@Body() dto: CreateMissingPartDto, @CurrentUser() user?: AuthUserPayload) {
    const rec = await this.prisma.missingPartRequest.create({
      data: {
        userId: user?.sub ?? null,
        customerName: dto.customerName.trim(),
        phone: normalizeIranPhone(dto.phone),
        partName: dto.partName.trim(),
        partNumber: dto.partNumber?.trim() || null,
        truckModel: dto.truckModel?.trim() || null,
        description: dto.description?.trim() || null,
        imageUrl: dto.imageUrl?.trim() || null,
      },
    });
    this.telegram.notifyMissingPart(rec).catch(() => undefined);
    return {
      id: rec.id,
      status: rec.status,
      message: 'درخواست قطعه‌ی شما با موفقیت ثبت شد. پس از بررسی موجودی با شما تماس می‌گیریم.',
    };
  }
}
