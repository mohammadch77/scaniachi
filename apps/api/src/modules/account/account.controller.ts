import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { normalizeIranPhone } from '@scaniachi/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../../common/guards/auth.guards';

class CreateAddressDto {
  @IsString()
  @Length(2, 80)
  title: string;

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

class CreateTicketDto {
  @IsString()
  @Length(3, 200)
  subject: string;

  @IsString()
  @Length(5, 2000)
  message: string;
}

@Controller('account')
@UseGuards(JwtAuthGuard)
export class AccountController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('addresses')
  listAddresses(@CurrentUser() user: AuthUserPayload) {
    return this.prisma.address.findMany({
      where: { userId: user.sub },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  @Post('addresses')
  createAddress(@CurrentUser() user: AuthUserPayload, @Body() dto: CreateAddressDto) {
    return this.prisma.address.create({
      data: {
        userId: user.sub,
        title: dto.title.trim(),
        recipientName: dto.recipientName.trim(),
        recipientPhone: normalizeIranPhone(dto.recipientPhone),
        province: dto.province.trim(),
        city: dto.city.trim(),
        fullAddress: dto.fullAddress.trim(),
        preferredCarrier: dto.preferredCarrier?.trim() || null,
      },
    });
  }

  @Delete('addresses/:id')
  async deleteAddress(@CurrentUser() user: AuthUserPayload, @Param('id') id: string) {
    await this.prisma.address.deleteMany({ where: { id, userId: user.sub } });
    return { deleted: true };
  }

  @Get('tickets')
  listTickets(@CurrentUser() user: AuthUserPayload) {
    return this.prisma.supportTicket.findMany({
      where: { userId: user.sub },
      orderBy: { updatedAt: 'desc' },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
  }

  @Post('tickets')
  createTicket(@CurrentUser() user: AuthUserPayload, @Body() dto: CreateTicketDto) {
    return this.prisma.supportTicket.create({
      data: {
        userId: user.sub,
        subject: dto.subject.trim(),
        messages: {
          create: { senderId: user.sub, body: dto.message.trim(), isAdmin: false },
        },
      },
      include: { messages: true },
    });
  }
}
