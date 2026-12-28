'use client';

import React from 'react';
import Link from 'next/link';
import { SITE_BRAND } from '@scaniachi/shared';
import {
  AppIcon,
  BrandInstagramIcon,
  BrandNeshanIcon,
  BrandTelegramIcon,
  BrandWhatsAppIcon,
} from '@/components/icons';
import { FALLBACK_CATEGORIES } from '@/lib/api/client';
import { useStore } from '@/context/store-context';

export function SiteFooter() {
  const { isEn, settings, categories: ctxCats } = useStore();
  const cats = ctxCats.length > 0 ? ctxCats : FALLBACK_CATEGORIES;
  const phones = (settings.phones?.length ? settings.phones : SITE_BRAND.phones).filter((p) => p.number?.trim());
  const tg = settings.socialBanners?.telegram;
  const ig = settings.socialBanners?.instagram;
  const ft = settings.footer;
  const fc = settings.floatingContact;
  const address = isEn ? settings.contactPage.addressEn : settings.contactPage.addressFa;
  const neshanUrl = settings.contactPage.neshanUrl?.trim() || 'https://neshan.org/maps/@36.2248,59.6552,15z';
  const neshanLabel = isEn
    ? settings.contactPage.neshanLabelEn || 'Find Us on Neshan Map'
    : settings.contactPage.neshanLabelFa || 'نشانی ما در نشان';

  const primaryPhone = phones[0]?.number || '09153441442';
  const waPhone = (fc?.whatsappNumber || primaryPhone).replace(/\D/g, '').replace(/^0/, '');
  const callPhone = fc?.phoneNumber || primaryPhone;
  const igUrl = fc?.instagramUrl || ig?.url || SITE_BRAND.instagramUrl;

  return (
    <>
      <footer className="mt-16 bg-scania-deep pb-20 pt-12 text-blue-100 md:pb-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-10 md:grid-cols-4">
            <div>
              <div className="mb-3 inline-block rounded-xl bg-white px-3.5 py-2">
                <img
                  src={ft.logoUrl || '/images/brand/logo-wordmark.jpg'}
                  alt={isEn ? settings.header.brandNameEn : settings.header.brandNameFa}
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="text-xs leading-7 text-blue-200">
                {isEn ? ft.aboutTextEn : ft.aboutTextFa}
              </p>
              {address && (
                <p className="mt-3 text-[11px] leading-6 text-blue-300">
                  <strong className="text-white">{isEn ? 'Office: ' : 'نشانی دفتر: '}</strong>
                  {address}
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">
                {isEn ? ft.categoriesColTitleEn : ft.categoriesColTitleFa}
              </h3>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-blue-200">
                {cats.map((c) => (
                  <li key={c.slug} className="truncate">
                    <Link href={`/category/${c.slug}`} className="hover:text-white">
                      • {isEn && c.nameEn ? c.nameEn : c.nameFa}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-black text-white">
                {isEn ? ft.linksColTitleEn : ft.linksColTitleFa}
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
                {isEn ? ft.contactColTitleEn : ft.contactColTitleFa}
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
                  <BrandTelegramIcon size={15} className="text-[#29B6F6]" />
                  <a href={tg?.url || SITE_BRAND.telegramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {tg?.handle || SITE_BRAND.telegramHandle}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <BrandInstagramIcon size={15} className="text-pink-400" />
                  <a href={ig?.url || SITE_BRAND.instagramUrl} target="_blank" rel="noreferrer" dir="ltr" className="font-mono text-white hover:underline">
                    {ig?.handle || SITE_BRAND.instagramHandle}
                  </a>
                </li>
                {neshanUrl && (
                  <li className="pt-1.5">
                    <a
                      href={neshanUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-xl border border-blue-400/35 bg-white/10 px-3 py-2 text-xs font-extrabold text-white shadow-soft transition hover:border-blue-300 hover:bg-white/20"
                    >
                      <BrandNeshanIcon size={22} className="shrink-0 rounded-md shadow-xs" />
                      <span>{neshanLabel}</span>
                      <span className="text-[10px] text-blue-200">↗</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 pt-5 text-[11px] text-blue-300 sm:flex-row">
            <span>{isEn ? ft.copyrightEn : ft.copyrightFa}</span>
            <span>
              {isEn ? 'Engineered by ' : 'طراحی و توسعه‌ی اختصاصی توسط '}
              <a
                href="https://www.scenestudio.ir"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-white underline-offset-4 transition hover:text-scania-sky hover:underline"
              >
                {isEn ? 'Scene Studio' : 'سن استدیو'}
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Quick Consultation Dock (Bottom-Left with Official WhatsApp, Instagram & Call Logos) */}
      {fc?.enabled !== false && (
        <div className="fixed bottom-24 left-3 z-30 flex flex-col gap-2.5 md:bottom-6 md:left-4">
          {fc?.showWhatsapp !== false && (
            <a
              href={`https://wa.me/98${waPhone}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-float ring-2 ring-white/80 transition hover:scale-110 hover:bg-[#1fb857] md:h-12 md:w-12"
            >
              <BrandWhatsAppIcon size={24} />
            </a>
          )}
          {fc?.showInstagram !== false && (
            <a
              href={igUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-float ring-2 ring-white/80 transition hover:scale-110 md:h-12 md:w-12"
            >
              <BrandInstagramIcon size={21} />
            </a>
          )}
          {fc?.showPhone !== false && (
            <a
              href={`tel:${callPhone}`}
              aria-label={isEn ? 'Call ScaniaChi' : 'تماس مستقیم با اسکانیاچی'}
              title={isEn ? 'Call ScaniaChi' : 'تماس مستقیم'}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-scania-blue text-white shadow-float ring-2 ring-white/80 transition hover:scale-110 hover:bg-scania-blueHover md:h-12 md:w-12"
            >
              <AppIcon name="phone" size={19} />
            </a>
          )}
        </div>
      )}
    </>
  );
}
