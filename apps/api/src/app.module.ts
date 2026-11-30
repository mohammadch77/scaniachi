import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './common/prisma/prisma.module';
import { HealthController } from './modules/health/health.controller';
import { AuthController } from './modules/auth/auth.controller';
import { AuthService } from './modules/auth/auth.service';
import { CatalogController } from './modules/catalog/catalog.controller';
import { CatalogService } from './modules/catalog/catalog.service';
import { MissingPartsController } from './modules/missing-parts/missing-parts.controller';
import { OrdersController } from './modules/orders/orders.controller';
import { OrdersService } from './modules/orders/orders.service';
import { UploadsController } from './modules/uploads/uploads.controller';
import { WalletController } from './modules/wallet/wallet.controller';
import { WalletService } from './modules/wallet/wallet.service';
import { FxController } from './modules/fx/fx.controller';
import { FxService } from './modules/fx/fx.service';
import { TelegramController } from './modules/telegram/telegram.controller';
import { TelegramService } from './modules/telegram/telegram.service';
import { AdminController } from './modules/admin/admin.controller';
import { AdminService } from './modules/admin/admin.service';
import { SmsService } from './modules/sms/sms.service';
import { PaymentsController } from './modules/payments/payments.controller';
import { PaymentsService } from './modules/payments/payments.service';
import { AccountController } from './modules/account/account.controller';
import { CmsController } from './modules/cms/cms.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    JwtModule.register({ global: true }),
    PrismaModule,
  ],
  controllers: [
    HealthController,
    AuthController,
    CatalogController,
    MissingPartsController,
    OrdersController,
    UploadsController,
    WalletController,
    FxController,
    TelegramController,
    AdminController,
    PaymentsController,
    AccountController,
    CmsController,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    AuthService,
    CatalogService,
    OrdersService,
    WalletService,
    FxService,
    TelegramService,
    AdminService,
    SmsService,
    PaymentsService,
  ],
})
export class AppModule {}
