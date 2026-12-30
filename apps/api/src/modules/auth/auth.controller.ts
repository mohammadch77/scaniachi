import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { PasswordLoginDto, RequestOtpDto, ResetPasswordDto, VerifyOtpDto } from './auth.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../../common/guards/auth.guards';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
    const secure = process.env.COOKIE_SECURE === 'true';
    res.cookie('sc_access_token', accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
      path: '/',
    });
    res.cookie('sc_refresh_token', refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 14 * 24 * 60 * 60 * 1000,
      path: '/api/v1/auth',
    });
  }

  @Post('otp/request')
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  requestOtp(@Body() dto: RequestOtpDto, @Req() req: Request) {
    return this.auth.requestOtp(dto.phone, req.ip, dto.purpose);
  }

  @Post('otp/verify')
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  async verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.verifyOtp(
      dto.phone,
      dto.code,
      dto.fullName,
      {
        ip: req.ip,
        ua: req.headers['user-agent'],
      },
      dto.password,
    );
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('password/reset')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.resetPasswordWithOtp(dto.phone, dto.code, dto.newPassword, {
      ip: req.ip,
      ua: req.headers['user-agent'],
    });
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { ok: true, user: result.user };
  }

  @Post('login')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async login(@Body() dto: PasswordLoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.passwordLogin(dto.phone, dto.password, {
      ip: req.ip,
      ua: req.headers['user-agent'],
    });
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.['sc_refresh_token'] || '';
    const result = await this.auth.refresh(token, { ip: req.ip, ua: req.headers['user-agent'] });
    this.setAuthCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.['sc_refresh_token']);
    res.clearCookie('sc_access_token', { path: '/' });
    res.clearCookie('sc_refresh_token', { path: '/api/v1/auth' });
    return { ok: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUserPayload) {
    return this.auth.getProfile(user.sub);
  }
}
