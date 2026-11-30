# ScaniaChi Enterprise E-Commerce Platform

طراحی و توسعه‌ی اختصاصی فروشگاه آنلاین قطعات استوک اصلی اسکانیا (**اسکانیاچی**) توسط **سن استدیو (`www.scenestudio.ir`)**.

## معماری و فناوری‌ها
- **Backend (`apps/api`):** `NestJS (Node.js + TypeScript Strict)` · `REST API /api/v1` · `Helmet` · `Throttler` · `HttpOnly JWT + Rotating Refresh Tokens`
- **Frontend (`apps/web`):** `Next.js 15 App Router (SSR)` · `Tailwind CSS` · `100% Self-Hosted Fonts (YekanBakh) & SVG Icons` (کاملاً مقاوم در برابر نت ملی)
- **Database (`apps/api/prisma`):** `PostgreSQL 16` + `Prisma ORM` (`UUID`, `BigInt` برای مبالغ، `Decimal(18,4)` برای نرخ ارز، `Immutable WalletLedger`، `AuditLog`)
- **Shared (`packages/shared`):** مبدل خودکار اسلاگ فینگلیش سئوشده (`toFinglishSlug`)، نرمال‌ساز شماره موبایل و فرمت چندارزی (`IRT / USD / IQD`)

## راه‌اندازی محلی
```bash
# 1. اجرای PostgreSQL 16
docker compose up -d

# 2. اعمال اسکیمای دیتابیس و داده‌های اولیه (Seed)
npm run db:generate
npm run prisma:push --workspace=@scaniachi/api
npm run db:seed

# 3. اجرای همزمان API (پورت 4000) و Web (پورت 3000)
npm run dev:api
npm run dev:web
```

## فعال‌سازی فونت یکان بخ (لوکال و بدون CDN)
فایل‌های `.woff2` لایسنس‌دار فونت یکان بخ را در مسیر `apps/web/public/fonts/yekanbakh/` قرار دهید. برای تعویض فونت یا آیکون‌های کل سایت در آینده، تنها فایل‌های زیر را ویرایش کنید:
- فونت: `apps/web/src/config/fonts.ts` و `apps/web/src/styles/fonts.css`
- آیکون‌ها: `apps/web/src/components/icons/index.tsx`
- رنگ‌ها و تم: `apps/web/src/app/globals.css`
