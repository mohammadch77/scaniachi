import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { OrdersService } from './orders.service';
import { CreateOrderDto, ValidateCouponDto } from './orders.dto';
import {
  AuthUserPayload,
  CurrentUser,
  JwtAuthGuard,
  OptionalJwtAuthGuard,
} from '../../common/guards/auth.guards';

@Controller()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get('shipping-methods')
  shippingMethods() {
    return this.orders.listShippingMethods();
  }

  @Post('coupons/validate')
  async validateCoupon(@Body() dto: ValidateCouponDto) {
    const { coupon, discountToman } = await this.orders.validateCoupon(
      dto.code,
      BigInt(dto.subtotalToman),
    );
    return { valid: true, code: coupon.code, discountToman };
  }

  /** Frictionless Checkout — works seamlessly WITHOUT requiring account login/registration */
  @Post('orders/checkout')
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  checkout(@CurrentUser() user: AuthUserPayload | undefined, @Body() dto: CreateOrderDto) {
    return this.orders.checkout(user, dto);
  }

  @Post('orders/:id/receipt')
  @UseGuards(OptionalJwtAuthGuard)
  @Throttle({ default: { limit: 12, ttl: 60000 } })
  submitReceipt(
    @CurrentUser() user: AuthUserPayload | undefined,
    @Param('id') orderId: string,
    @Body() body: { receiptImageUrl: string; refCode?: string; receiptToken?: string },
  ) {
    return this.orders.submitCardToCardReceipt(user?.sub, orderId, body);
  }

  @Get('orders/my')
  @UseGuards(JwtAuthGuard)
  myOrders(@CurrentUser() user: AuthUserPayload) {
    return this.orders.myOrders(user.sub);
  }
}
