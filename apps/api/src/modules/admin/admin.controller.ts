import { Body, Controller, Delete, Get, Header, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { BannerSlot, DiscountType, MediaType, OrderStatus, UserRole } from '@prisma/client';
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

  @Get('products')
  products() {
    return this.admin.listProducts();
  }

  @Post('products')
  createProduct(@CurrentUser() user: AuthUserPayload, @Body() dto: AdminCreateProductDto) {
    return this.admin.createProduct(user.sub, dto);
  }

  @Patch('products/:id')
  updateProduct(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body()
    body: {
      priceToman?: number;
      partnerPriceToman?: number | null;
      stockQty?: number;
      isActive?: boolean;
      isFeatured?: boolean;
      titleFa?: string;
    },
  ) {
    return this.admin.updateProduct(user.sub, id, body);
  }

  @Post('products/:id/media')
  attachMedia(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: { url: string; type: MediaType; mimeType: string; sizeBytes: number; altFa?: string },
  ) {
    return this.admin.attachProductMedia(user.sub, id, body);
  }

  @Get('banners')
  banners() {
    return this.admin.listBanners();
  }

  @Post('banners')
  createBanner(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { slot: BannerSlot; titleFa: string; subtitleFa?: string; targetUrl?: string; imageUrl?: string },
  ) {
    return this.admin.createBanner(user.sub, body);
  }

  @Delete('banners/:id')
  deleteBanner(@CurrentUser() user: AuthUserPayload, @Param('id') id: string) {
    return this.admin.deleteBanner(user.sub, id);
  }

  @Get('coupons')
  coupons() {
    return this.admin.listCoupons();
  }

  @Post('coupons')
  createCoupon(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { code: string; type: DiscountType; value: number; maxDiscountToman?: number; maxUses?: number },
  ) {
    return this.admin.createCoupon(user.sub, body);
  }

  @Get('audit-logs')
  @Roles(UserRole.ADMIN)
  auditLogs() {
    return this.admin.listAuditLogs();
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
