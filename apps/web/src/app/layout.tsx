import React from 'react';
import type { Metadata } from 'next';
import { SITE_BRAND } from '@scaniachi/shared';
import './globals.css';
import { fetchBootstrap } from '@/lib/api/client';
import { StoreProvider } from '@/context/store-context';
import { StoreChrome } from '@/components/layout/StoreChrome';
import { buildOrganizationJsonLd, buildWebsiteSearchJsonLd, SITE_URL } from '@/lib/seo/structured-data';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_BRAND.nameFa} | ${SITE_BRAND.taglineFa}`,
    template: `%s | ${SITE_BRAND.nameFa}`,
  },
  description:
    'واردکننده و عرضه‌کننده‌ی تخصصی انواع بردهای الکترونیکی ECU، سنسورجات، لوازم برقی و مکانیکی موتوری، گیربکس، ریتارد، اتاق و شاسی و لوازم استوک اصلی اروپایی اسکانیا با تست سلامت و ارسال سریع به سراسر کشور.',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
    languages: { 'fa-IR': SITE_URL, en: `${SITE_URL}?lang=en` },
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
  const googleVerify =
    bootstrap.siteSettings?.seoConfig?.googleSiteVerification?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
    '';
  const bingVerify = bootstrap.siteSettings?.seoConfig?.bingSiteVerification?.trim() || '';

  return (
    <html lang="fa" dir="rtl">
      <head>
        {googleVerify && <meta name="google-site-verification" content={googleVerify} />}
        {bingVerify && <meta name="msvalidate.01" content={bingVerify} />}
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
          <StoreChrome>{children}</StoreChrome>
        </StoreProvider>
      </body>
    </html>
  );
}
