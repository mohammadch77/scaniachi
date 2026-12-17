import { Body, Controller, Get, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { FxService } from './fx.service';
import { UpdateFxGuardDto, UpdateFxRateDto } from './fx.dto';
import {
  AuthUserPayload,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../../common/guards/auth.guards';

@Controller()
export class FxController {
  constructor(private readonly fx: FxService) {}

  @Get('fx/rates')
  rates() {
    return this.fx.getRates();
  }

  @Get('admin/fx/logs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  logs(@Query('limit') limit?: string) {
    return this.fx.getLogs(limit ? Number(limit) : 50);
  }

  @Patch('admin/fx/rates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateRate(@CurrentUser() admin: AuthUserPayload, @Body() dto: UpdateFxRateDto) {
    return this.fx.adminUpdateRate(admin.sub, dto);
  }

  @Patch('admin/fx/guard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateGuard(@CurrentUser() admin: AuthUserPayload, @Body() dto: UpdateFxGuardDto) {
    return this.fx.updateGuard(admin.sub, dto);
  }

  @Post('admin/fx/sync')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  syncNow() {
    return this.fx.syncFromExternalSource(true);
  }
}
