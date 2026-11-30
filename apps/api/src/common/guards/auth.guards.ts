import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

export interface AuthUserPayload {
  sub: string;
  phone: string;
  role: UserRole;
  isPartnerApproved: boolean;
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserPayload | undefined => {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    return req.user;
  },
);

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.['sc_access_token'];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    const token = extractToken(req);
    if (!token) throw new UnauthorizedException('لطفاً ابتدا وارد حساب کاربری خود شوید.');

    try {
      const payload = await this.jwt.verifyAsync<AuthUserPayload>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_in_prod',
      });
      req.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('نشست کاربری منقضی شده است. لطفاً مجدداً وارد شوید.');
    }
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    const token = extractToken(req);
    if (token) {
      try {
        req.user = await this.jwt.verifyAsync<AuthUserPayload>(token, {
          secret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret_change_in_prod',
        });
      } catch {
        // Invalid/expired optional token simply treats caller as guest
      }
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    if (!req.user || !required.includes(req.user.role)) {
      throw new ForbiddenException('شما مجوز دسترسی به این بخش را ندارید.');
    }
    return true;
  }
}
