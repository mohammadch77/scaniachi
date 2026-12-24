import { Body, Controller, ForbiddenException, Headers, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { TelegramService } from './telegram.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/guards/auth.guards';

@Controller()
export class TelegramController {
  constructor(private readonly telegram: TelegramService) {}

  @Post('telegram/webhook')
  webhook(
    @Headers('x-telegram-bot-api-secret-token') secret: string | undefined,
    @Body() update: Record<string, unknown>,
  ) {
    const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (expected && secret !== expected) {
      throw new ForbiddenException('Invalid Telegram webhook secret.');
    }
    return this.telegram.handleWebhookUpdate(update as Parameters<TelegramService['handleWebhookUpdate']>[0]);
  }

  @Post('admin/telegram/test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  testBot() {
    return this.telegram.sendTestAlert();
  }
}
