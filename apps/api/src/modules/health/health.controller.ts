import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    let db = 'ok';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      db = 'unavailable';
    }
    return {
      status: db === 'ok' ? 'ok' : 'degraded',
      service: 'scaniachi-api',
      db,
      timestamp: new Date().toISOString(),
    };
  }
}
