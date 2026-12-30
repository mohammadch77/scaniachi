import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { BannerSlot, DiscountType, MediaType, OrderStatus, PartnerAppStatus, UserRole } from '@prisma/client';
import { AdminService } from './admin.service';
import { SmsService } from '../sms/sms.service';
import {
  AdminCreateCategoryDto,
  AdminCreateProductDto,
  AdminUpdateCategoryDto,
  AdminUpdateMissingPartDto,
  AdminUpdateOrderDto,
  AdminUpdateProductDto,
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
  constructor(
    private readonly admin: AdminService,
    private readonly sms: SmsService,
  ) {}

  @Get('me')
  me(@CurrentUser() user: AuthUserPayload) {
    return this.admin.getAdminProfile(user.sub);
  }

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
    @Body() body: AdminUpdateProductDto,
  ) {
    return this.admin.updateProduct(user.sub, id, body);
  }

  @Delete('products/:id')
  deleteProduct(@CurrentUser() user: AuthUserPayload, @Param('id') id: string) {
    return this.admin.deleteProduct(user.sub, id);
  }

  @Post('products/:id/media')
  attachMedia(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body()
    body: {
      url: string;
      type: MediaType;
      mimeType: string;
      sizeBytes: number;
      altFa?: string;
      isPrimary?: boolean;
    },
  ) {
    return this.admin.attachProductMedia(user.sub, id, body);
  }

  @Delete('media/:mediaId')
  deleteMedia(@CurrentUser() user: AuthUserPayload, @Param('mediaId') mediaId: string) {
    return this.admin.deleteProductMedia(user.sub, mediaId);
  }

  @Get('categories')
  categories() {
    return this.admin.listCategories();
  }

  @Post('categories')
  createCategory(@CurrentUser() user: AuthUserPayload, @Body() dto: AdminCreateCategoryDto) {
    return this.admin.createCategory(user.sub, dto);
  }

  @Patch('categories/:id')
  updateCategory(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body() dto: AdminUpdateCategoryDto,
  ) {
    return this.admin.updateCategory(user.sub, id, dto);
  }

  @Delete('categories/:id')
  deleteCategory(@CurrentUser() user: AuthUserPayload, @Param('id') id: string) {
    return this.admin.deleteCategory(user.sub, id);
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

  @Post('orders/:id/receipt/review')
  reviewOrderReceipt(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: { approve: boolean; adminNote?: string },
  ) {
    return this.admin.reviewOrderReceipt(user.sub, id, body);
  }

  @Get('orders/export/csv')
  async exportOrdersCsv(@Res() res: Response) {
    const csv = await this.admin.exportOrdersCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="scaniachi-sales-report.csv"');
    res.send(csv);
  }

  @Get('users')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  users() {
    return this.admin.listUsers();
  }

  @Post('users')
  @Roles(UserRole.ADMIN)
  createUser(
    @CurrentUser() admin: AuthUserPayload,
    @Body()
    body: {
      fullName: string;
      phone: string;
      password?: string;
      email?: string;
      role?: UserRole;
      staffLevel?: 'OPERATIONS_ADMIN' | 'WRITER' | null;
      partnerCompanyName?: string;
    },
  ) {
    return this.admin.createUserByAdmin(admin.sub, body);
  }

  @Patch('users/:id/staff-level')
  @Roles(UserRole.ADMIN)
  updateStaffLevel(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: { role: UserRole; staffLevel?: 'OPERATIONS_ADMIN' | 'WRITER' | null; password?: string },
  ) {
    return this.admin.updateStaffRole(admin.sub, id, body);
  }

  @Get('users/:id')
  @Roles(UserRole.ADMIN)
  userDetail(@Param('id') id: string) {
    return this.admin.getUserDetail(id);
  }

  @Patch('users/:id/profile')
  @Roles(UserRole.ADMIN)
  updateUserProfile(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body()
    body: {
      fullName?: string;
      email?: string | null;
      partnerCompanyName?: string | null;
      partnerCreditLimit?: number;
      role?: UserRole;
      isPartnerApproved?: boolean;
      isBlocked?: boolean;
      telegramChatId?: string | null;
    },
  ) {
    return this.admin.updateUserProfile(admin.sub, id, body);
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

  @Get('settings')
  getSettings() {
    return this.admin.getSiteSettings();
  }

  @Put('settings/:key')
  updateSetting(
    @CurrentUser() admin: AuthUserPayload,
    @Param('key') key: string,
    @Body() body: { value: unknown },
  ) {
    return this.admin.updateSiteSetting(admin.sub, key, body.value);
  }

  @Get('blog/categories')
  blogCategories() {
    return this.admin.listBlogCategories();
  }

  @Post('blog/categories')
  createBlogCategory(
    @CurrentUser() admin: AuthUserPayload,
    @Body() body: { nameFa: string; nameEn?: string; slug?: string; descriptionFa?: string; sortOrder?: number },
  ) {
    return this.admin.createBlogCategory(admin.sub, body);
  }

  @Delete('blog/categories/:id')
  deleteBlogCategory(@CurrentUser() admin: AuthUserPayload, @Param('id') id: string) {
    return this.admin.deleteBlogCategory(admin.sub, id);
  }

  @Get('blog/posts')
  blogPosts() {
    return this.admin.listBlogPosts();
  }

  @Post('blog/posts')
  createBlogPost(@CurrentUser() admin: AuthUserPayload, @Body() body: Parameters<AdminService['createBlogPost']>[1]) {
    return this.admin.createBlogPost(admin.sub, body);
  }

  @Patch('blog/posts/:id')
  updateBlogPost(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: Parameters<AdminService['updateBlogPost']>[2],
  ) {
    return this.admin.updateBlogPost(admin.sub, id, body);
  }

  @Delete('blog/posts/:id')
  deleteBlogPost(@CurrentUser() admin: AuthUserPayload, @Param('id') id: string) {
    return this.admin.deleteBlogPost(admin.sub, id);
  }

  @Get('cooperation')
  cooperationApps() {
    return this.admin.listPartnerApplications();
  }

  @Patch('cooperation/:id')
  reviewCooperation(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: { status: PartnerAppStatus; adminNote?: string },
  ) {
    return this.admin.reviewPartnerApplication(admin.sub, id, body);
  }

  @Post('sms/test')
  testSmsPattern(@Body() body: { phone: string; type?: 'otp' | 'reset' }) {
    return this.sms.sendTestPattern(body.phone, body.type || 'otp');
  }
}
