import React from 'react';
import Link from 'next/link';
import { SITE_BRAND } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { FALLBACK_CATEGORIES } from '@/lib/api/client';

export function SiteFooter() {
  return (
    <>
      <footer className="mt-16 bg-scania-deep pb-20 pt-12 text-blue-100 md:pb-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 md:grid-cols-4">
            <div>
              <div className="mb-3 inline-block rounded-xl bg-white px-3.5 py-2">
                <img
                  src="/images/brand/logo-wordmark.jpg"
                  alt="اسکانیاچی"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="text-xs leading-7 text-blue-200">
                مجموعه‌ی اسکانیاچی، واردکننده و عرضه‌کننده‌ی تخصصی بردهای الکترونیکی، کلیدهای داشبورد، سنسورها و لوازم استوک اصلی اروپایی اسکانیا با تست سلامت و ارسال سریع به سراسر ایران و عراق.
              </p>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">دسته‌بندی قطعات</h3>
              <ul className="space-y-2 text-xs text-blue-200">
                {FALLBACK_CATEGORIES.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/category/${c.slug}`} className="hover:text-white">
                      • {c.nameFa}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">خدمات و پشتیبانی</h3>
              <ul className="space-y-2 text-xs text-blue-200">
                <li>
                  <Link href="/request-part" className="hover:text-white">
                    • ثبت درخواست قطعه‌ی ناموجود
                  </Link>
                </li>
                <li>
                  <Link href="/category/all?sort=discount" className="hover:text-white">
                    • جشنواره‌ی فروش ویژه
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white">
                    • سبد خرید و تسویه‌حساب
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-white">
                    • مقالات و راهنمای فنی اسکانیا
                  </Link>
                </li>
                <li>
                  <Link href="/about-scaniachi" className="hover:text-white">
                    • درباره‌ی مجموعه‌ی اسکانیاچی
                  </Link>
                </li>
                <li>
                  <Link href="/contact-scaniachi" className="hover:text-white">
                    • تماس مستقیم و مشاوره
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">راه‌های ارتباط مستقیم</h3>
              <ul className="space-y-2.5 text-xs text-blue-200">
                {SITE_BRAND.phones.map((p) => (
                  <li key={p.number} className="flex items-center gap-2">
                    <AppIcon name="phone" size={14} className="text-scania-sky" />
                    <span>{p.labelFa}:</span>
                    <a href={`tel:${p.number}`} className="font-mono font-bold text-white hover:underline" dir="ltr">
                      {p.number}
                    </a>
                  </li>
                ))}
                <li className="flex items-center gap-2">
                  <AppIcon name="send" size={14} className="text-scania-sky" />
                  <a href={SITE_BRAND.telegramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {SITE_BRAND.telegramHandle}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <AppIcon name="sparkles" size={14} className="text-scania-sky" />
                  <a href={SITE_BRAND.instagramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {SITE_BRAND.instagramHandle}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 pt-5 text-[11px] text-blue-300 sm:flex-row">
            <span>© تمامی حقوق برای فروشگاه آنلاین قطعات استوک اسکانیاچی محفوظ است.</span>
            <span>
              طراحی و توسعه‌ی اختصاصی توسط <strong className="text-white">{SITE_BRAND.developerCredit}</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Quick Consultation Dock (Hesam Pattern — WhatsApp & Call) */}
      <div className="fixed bottom-20 left-4 z-30 flex flex-col gap-2 md:bottom-6">
        <a
          href="https://wa.me/989153441442"
          target="_blank"
          rel="noreferrer"
          aria-label="مشاوره در واتساپ"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-float transition hover:scale-105 hover:bg-emerald-700"
        >
          <AppIcon name="whatsapp" size={20} />
        </a>
        <a
          href="tel:09153441442"
          aria-label="تماس مستقیم با اسکانیاچی"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-scania-blue text-white shadow-float transition hover:scale-105 hover:bg-scania-blueHover"
        >
          <AppIcon name="phone" size={18} />
        </a>
      </div>
    </>
  );
}
