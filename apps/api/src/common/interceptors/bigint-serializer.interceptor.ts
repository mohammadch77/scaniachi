import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Recursively converts Prisma BigInt & Decimal values into JSON-safe primitives.
 * Monetary BigInts are serialized as safe numbers (up to 9e15) or strings if larger.
 */
function serializeSafe(value: unknown): unknown {
  if (typeof value === 'bigint') {
    const asNum = Number(value);
    return Number.isSafeInteger(asNum) ? asNum : value.toString();
  }
  if (value instanceof Date) return value.toISOString();
  if (value && typeof value === 'object') {
    // Handle Prisma Decimal objects cleanly
    if ('toNumber' in value && typeof (value as { toNumber: unknown }).toNumber === 'function') {
      return (value as { toNumber: () => number }).toNumber();
    }
    if (Array.isArray(value)) return value.map(serializeSafe);
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = serializeSafe(v);
    }
    return out;
  }
  return value;
}

@Injectable()
export class BigIntSerializerInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => serializeSafe(data)));
  }
}
