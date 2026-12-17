'use client';

import React from 'react';
import Link from 'next/link';
import { SITE_BRAND } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { FALLBACK_CATEGORIES } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

export function SiteFooter() {
  const { isEn, settings, categories: ctxCats } = useStore();
  const cats = ctxCats.length > 0 ? ctxCats : FALLBACK_CATEGORIES;
  const phones = settings.phones?.length ? settings.phones : SITE_BRAND.phones;
  const tg = settings.socialBanners?.telegram;
  const ig = settings.socialBanners?.instagram;

  return (
    <>
      <footer className="mt-16 bg-scania-deep pb-20 pt-12 text-blue-100 md:pb-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 md:grid-cols-4">
            <div>
              <div className="mb-3 inline-block rounded-xl bg-white px-3.5 py-2">
                <img
                  src="/images/brand/logo-wordmark.jpg"
                  alt={isEn ? 'ScaniaChi' : 'اسکانیاچی'}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="text-xs leading-7 text-blue-200">
                {isEn
                  ? 'ScaniaChi is a specialized importer of genuine European used Scania ECUs, cabin switches, sensors, and drivetrain parts with technical testing and fast dispatch.'
                  : 'مجموعه‌ی اسکانیاچی، واردکننده و عرضه‌کننده‌ی تخصصی بردهای الکترونیکی، کلیدهای داشبورد، سنسورها و لوازم استوک اصلی اروپایی اسکانیا با تست سلامت و ارسال سریع به سراسر کشور.'}
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">
                {isEn ? 'Parts Categories' : 'دسته‌بندی قطعات'}
              </h3>
              <ul className="space-y-2 text-xs text-blue-200">
                {cats.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="hover:text-white">
                      • {isEn && c.nameEn ? c.nameEn : c.nameFa}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">
                {isEn ? 'Services & Pages' : 'خدمات و صفحات سایت'}
              </h3>
              <ul className="space-y-2 text-xs text-blue-200">
                <li>
                  <Link href="/request-part" className="hover:text-white">
                    • {isEn ? 'Missing Part Inquiry' : 'ثبت درخواست قطعه‌ی ناموجود'}
                  </Link>
                </li>
                <li>
                  <Link href="/category/all?sort=discount" className="hover:text-white">
                    • {isEn ? 'Special Discounts' : 'جشنواره‌ی فروش ویژه'}
                  </Link>
                </li>
                <li>
                  <Link href="/cooperation" className="hover:text-white">
                    • {isEn ? 'Partner & Affiliate Program' : 'همکاری در فروش و تعمیرگاه‌ها'}
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white">
                    • {isEn ? 'Technical Blog' : 'مقالات و راهنمای فنی اسکانیا'}
                  </Link>
                </li>
                <li>
                  <Link href="/about-scaniachi" className="hover:text-white">
                    • {isEn ? 'About ScaniaChi' : 'درباره‌ی مجموعه‌ی اسکانیاچی'}
                  </Link>
                </li>
                <li>
                  <Link href="/contact-scaniachi" className="hover:text-white">
                    • {isEn ? 'Contact & Support' : 'تماس مستقیم و مشاوره'}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">
                {isEn ? 'Direct Contact' : 'راه‌های ارتباط مستقیم'}
              </h3>
              <ul className="space-y-2.5 text-xs text-blue-200">
                {phones.map((p) => (
                  <li key={p.number} className="flex items-center gap-2">
                    <AppIcon name="phone" size={14} className="text-scania-sky" />
                    <span>{isEn ? p.labelEn : p.labelFa}:</span>
                    <a href={`tel:${p.number}`} className="font-mono font-bold text-white hover:underline" dir="ltr">
                      {p.number}
                    </a>
                  </li>
                ))}
                <li className="flex items-center gap-2">
                  <AppIcon name="send" size={14} className="text-scania-sky" />
                  <a href={tg?.url || SITE_BRAND.telegramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {SITE_BRAND.telegramHandle}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <AppIcon name="sparkles" size={14} className="text-scania-sky" />
                  <a href={ig?.url || SITE_BRAND.instagramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {SITE_BRAND.instagramHandle}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 pt-5 text-[11px] text-blue-300 sm:flex-row">
            <span>
              {isEn
                ? '© All rights reserved for ScaniaChi Genuine Scania Parts.'
                : '© تمامی حقوق برای فروشگاه آنلاین قطعات استوک اسکانیاچی محفوظ است.'}
            </span>
            <span>
              {isEn ? 'Engineered by ' : 'طراحی و توسعه‌ی اختصاصی توسط '}
              <strong className="text-white">{isEn ? SITE_BRAND.developerCreditEn : SITE_BRAND.developerCredit}</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Quick Consultation Dock */}
      <div className="fixed bottom-16 left-3 z-30 flex flex-col gap-2 md:bottom-6 md:left-4">
        <a
          href={`https://wa.me/98${(phones[0]?.number || '09153441442').replace(/^0/, '')}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-float transition hover:scale-105 hover:bg-emerald-700 md:h-11 md:w-11"
        >
          <AppIcon name="whatsapp" size={18} />
        </a>
        <a
          href={`tel:${phones[0]?.number || '09153441442'}`}
          aria-label="Call ScaniaChi"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-scania-blue text-white shadow-float transition hover:scale-105 hover:bg-scania-blueHover md:h-11 md:w-11"
        >
          <AppIcon name="phone" size={17} />
        </a>
      </div>
    </>
  );
}
