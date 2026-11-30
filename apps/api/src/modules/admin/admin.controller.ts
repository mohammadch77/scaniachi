import { Body, Controller, Get, Header, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { OrderStatus, UserRole } from '@prisma/client';
import { AdminService } from './admin.service';
import {
  AdminCreateProductDto,
  AdminUpdateMissingPartDto,
  AdminUpdateOrderDto,
  AdminUpdateUserPartnerDto,
} from './admin.dto';
import {
  AuthUserPayload,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../../common/guards/auth.guards';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('dashboard')
  dashboard() {
    return this.admin.getDashboardSummary();
  }

  @Post('products')
  createProduct(@CurrentUser() user: AuthUserPayload, @Body() dto: AdminCreateProductDto) {
    return this.admin.createProduct(user.sub, dto);
  }

  @Get('orders')
  orders(@Query('status') status?: OrderStatus) {
    return this.admin.listOrders(status);
  }

  @Patch('orders/:id')
  updateOrder(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body() dto: AdminUpdateOrderDto,
  ) {
    return this.admin.updateOrderStatus(user.sub, id, dto);
  }

  @Get('orders/export/csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="scaniachi-sales-report.csv"')
  exportOrdersCsv() {
    return this.admin.exportOrdersCsv();
  }

  @Get('users')
  @Roles(UserRole.ADMIN)
  users() {
    return this.admin.listUsers();
  }

  @Patch('users/:id/partner')
  @Roles(UserRole.ADMIN)
  updatePartner(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() dto: AdminUpdateUserPartnerDto,
  ) {
    return this.admin.updateUserPartner(admin.sub, id, dto);
  }

  @Get('missing-parts')
  missingParts() {
    return this.admin.listMissingParts();
  }

  @Patch('missing-parts/:id')
  updateMissingPart(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() dto: AdminUpdateMissingPartDto,
  ) {
    return this.admin.updateMissingPart(admin.sub, id, dto);
  }
}
