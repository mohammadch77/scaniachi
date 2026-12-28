import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { UserRole, WithdrawalStatus } from '@prisma/client';
import { WalletService } from './wallet.service';
import {
  AdminAdjustWalletDto,
  RequestDepositDto,
  RequestWithdrawalDto,
  ReviewWithdrawalDto,
  SubmitWalletCardToCardDto,
} from './wallet.dto';
import {
  AuthUserPayload,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../../common/guards/auth.guards';

@Controller()
export class WalletController {
  constructor(private readonly wallet: WalletService) {}

  @Get('wallet/me')
  @UseGuards(JwtAuthGuard)
  myWallet(@CurrentUser() user: AuthUserPayload) {
    return this.wallet.getMyWallet(user.sub);
  }

  @Post('wallet/deposit')
  @UseGuards(JwtAuthGuard)
  deposit(@CurrentUser() user: AuthUserPayload, @Body() dto: RequestDepositDto) {
    return this.wallet.initiateDeposit(user.sub, dto.amountToman);
  }

  @Post('wallet/deposit/verify')
  @UseGuards(JwtAuthGuard)
  verifyDeposit(
    @CurrentUser() user: AuthUserPayload,
    @Body() body: { authority: string; refId?: string },
  ) {
    return this.wallet.verifyDeposit(user.sub, body.authority, body.refId);
  }

  @Post('wallet/deposit/card-to-card')
  @UseGuards(JwtAuthGuard)
  submitCardToCardDeposit(
    @CurrentUser() user: AuthUserPayload,
    @Body() dto: SubmitWalletCardToCardDto,
  ) {
    return this.wallet.submitCardToCardDeposit(user.sub, dto);
  }

  @Post('wallet/withdrawals')
  @UseGuards(JwtAuthGuard)
  requestWithdrawal(@CurrentUser() user: AuthUserPayload, @Body() dto: RequestWithdrawalDto) {
    return this.wallet.requestWithdrawal(user.sub, dto);
  }

  @Get('admin/wallet/withdrawals')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  listWithdrawals(@Query('status') status?: WithdrawalStatus) {
    return this.wallet.listWithdrawalsForAdmin(status);
  }

  @Patch('admin/wallet/withdrawals/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  reviewWithdrawal(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() dto: ReviewWithdrawalDto,
  ) {
    return this.wallet.reviewWithdrawal(admin.sub, id, dto);
  }

  @Get('admin/wallet/deposits')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  listWalletDeposits() {
    return this.wallet.listWalletDepositsForAdmin();
  }

  @Post('admin/wallet/deposits/:id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  reviewWalletDeposit(
    @CurrentUser() admin: AuthUserPayload,
    @Param('id') id: string,
    @Body() body: { approve: boolean; adminNote?: string },
  ) {
    return this.wallet.reviewWalletDeposit(admin.sub, id, body);
  }

  @Post('admin/wallet/adjust')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  adjustWallet(@CurrentUser() admin: AuthUserPayload, @Body() dto: AdminAdjustWalletDto) {
    return this.wallet.adminAdjustWallet(admin.sub, dto);
  }
}
