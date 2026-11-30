import { Body, Controller, ForbiddenException, Headers, Post } from '@nestjs/common';
import { TelegramService } from './telegram.service';

@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegram: TelegramService) {}

  @Post('webhook')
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
}
