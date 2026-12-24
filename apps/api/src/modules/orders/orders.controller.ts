import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, ValidateCouponDto } from './orders.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../../common/guards/auth.guards';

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

  @Post('orders/checkout')
  @UseGuards(JwtAuthGuard)
  checkout(@CurrentUser() user: AuthUserPayload, @Body() dto: CreateOrderDto) {
    return this.orders.checkout(user, dto);
  }

  @Post('orders/:id/receipt')
  @UseGuards(JwtAuthGuard)
  submitReceipt(
    @CurrentUser() user: AuthUserPayload,
    @Param('id') orderId: string,
    @Body() body: { receiptImageUrl: string; refCode?: string },
  ) {
    return this.orders.submitCardToCardReceipt(user.sub, orderId, body);
  }

  @Get('orders/my')
  @UseGuards(JwtAuthGuard)
  myOrders(@CurrentUser() user: AuthUserPayload) {
    return this.orders.myOrders(user.sub);
  }
}
