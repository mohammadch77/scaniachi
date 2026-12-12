import React from 'react';
import type { Metadata } from 'next';
import { SITE_BRAND } from '@scaniachi/shared';
import './globals.css';
import { fetchBootstrap } from '@/lib/api/client';
import { StoreProvider } from '@/context/store-context';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { buildOrganizationJsonLd, buildWebsiteSearchJsonLd, SITE_URL } from '@/lib/seo/structured-data';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_BRAND.nameFa} | ${SITE_BRAND.taglineFa}`,
    template: `%s | ${SITE_BRAND.nameFa}`,
  },
  description:
    'واردکننده مستقیم بردهای الکترونیکی ECU، کلیدهای اتاق و داشبورد، فلت فرمان، سنسورها و قطعات استوک اصلی اروپایی اسکانیا سری R، S، G و P با تست فنی و ارسال سریع به ایران و عراق.',
  alternates: {
    canonical: SITE_URL,
    languages: { 'fa-IR': SITE_URL, 'ar-IQ': `${SITE_URL}?lang=ar` },
  },
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    url: SITE_URL,
    siteName: SITE_BRAND.nameFa,
    title: `${SITE_BRAND.nameFa} — ${SITE_BRAND.taglineFa}`,
    description: 'خرید تخصصی قطعات استوک اصلی اسکانیا با کد فنی OEM، ویدیوی واقعی قطعه و قیمت ارزی به‌روز.',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const bootstrap = await fetchBootstrap();

  return (
    <html lang="fa" dir="rtl">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildOrganizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebsiteSearchJsonLd()) }}
        />
      </head>
      <body className="min-h-screen bg-surface-canvas text-ink">
        <StoreProvider
          initialFx={bootstrap.fx}
          initialSettings={bootstrap.siteSettings}
          initialCategories={bootstrap.categories}
        >
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
