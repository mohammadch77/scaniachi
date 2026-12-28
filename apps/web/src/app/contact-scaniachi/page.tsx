'use client';

import React from 'react';
import { SITE_BRAND } from '@scaniachi/shared';
import { AppIcon, BrandInstagramIcon, BrandNeshanIcon, BrandTelegramIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';

export default function ContactScaniachiPage() {
  const { isEn, settings } = useStore();
  const c = settings.contactPage;
  const phones = (settings.phones?.length ? settings.phones : SITE_BRAND.phones).filter((p) => p.number?.trim());
  const tg = settings.socialBanners.telegram;
  const ig = settings.socialBanners.instagram;
  const neshanUrl = c.neshanUrl?.trim() || 'https://neshan.org/maps/@36.2248,59.6552,15z';
  const neshanLabel = isEn ? c.neshanLabelEn || 'Find Us on Neshan Map' : c.neshanLabelFa || 'نشانی ما در نشان';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-10">
        <h1 className="mb-2 text-2xl font-black text-scania-navy">
          {isEn ? c.titleEn : c.titleFa}
        </h1>
        <p className="mb-6 whitespace-pre-line text-sm leading-7 text-ink-soft">
          {isEn ? c.bodyEn : c.bodyFa}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {phones.map((p) => (
            <a
              key={p.number}
              href={`tel:${p.number}`}
              className="flex items-center justify-between rounded-panel border border-line bg-surface-canvas p-5 transition hover:border-scania-blue hover:bg-scania-ice"
            >
              <div>
                <span className="block text-xs text-ink-muted">
                  {isEn ? `Direct Call (${p.labelEn})` : `تماس مستقیم (${p.labelFa})`}
                </span>
                <strong className="font-mono text-lg font-black text-scania-navy" dir="ltr">
                  {p.number}
                </strong>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-scania-blue text-white shadow-soft">
                <AppIcon name="phone" size={20} />
              </span>
            </a>
          ))}

          <a
            href={tg?.url || SITE_BRAND.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-panel border border-sky-200 bg-sky-50/70 p-5 transition hover:border-[#229ED9]"
          >
            <div>
              <span className="block text-xs font-bold text-[#229ED9]">{isEn ? 'Telegram Channel & Bot' : 'تلگرام اسکانیاچی'}</span>
              <strong className="font-mono text-sm font-black text-scania-navy" dir="ltr">
                {tg?.handle || SITE_BRAND.telegramHandle}
              </strong>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#229ED9] text-white shadow-soft">
              <BrandTelegramIcon size={22} />
            </span>
          </a>

          <a
            href={ig?.url || SITE_BRAND.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-panel border border-pink-200/80 bg-pink-50/40 p-5 transition hover:border-pink-400"
          >
            <div>
              <span className="block text-xs font-bold text-pink-600">{isEn ? 'Instagram Page' : 'اینستاگرام اسکانیاچی'}</span>
              <strong className="font-mono text-sm font-black text-scania-navy" dir="ltr">
                {ig?.handle || SITE_BRAND.instagramHandle}
              </strong>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white shadow-soft">
              <BrandInstagramIcon size={21} />
            </span>
          </a>

          {neshanUrl && (
            <a
              href={neshanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-panel border border-blue-200 bg-blue-50/60 p-5 transition hover:border-[#1C69FF] hover:bg-blue-50"
            >
              <div>
                <span className="block text-xs font-bold text-[#1C69FF]">
                  {isEn ? 'Direct Navigation (Neshan)' : 'مسیریابی مستقیم روی نقشه نشان'}
                </span>
                <strong className="mt-0.5 block text-sm font-black text-scania-navy">
                  {neshanLabel} ↗
                </strong>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-soft ring-1 ring-blue-100">
                <BrandNeshanIcon size={28} />
              </span>
            </a>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-panel border border-line bg-surface-canvas p-4 text-xs text-ink-soft sm:grid-cols-2">
          <div>
            <strong className="mb-1 block text-scania-navy">{isEn ? 'Address:' : 'نشانی فروشگاه و انبار:'}</strong>
            <p>{isEn ? c.addressEn : c.addressFa}</p>
            {neshanUrl && (
              <a
                href={neshanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-[11px] font-extrabold text-[#1C69FF] shadow-xs transition hover:border-[#1C69FF] hover:bg-[#1C69FF] hover:text-white"
              >
                <BrandNeshanIcon size={18} />
                <span>{neshanLabel}</span>
                <span>↗</span>
              </a>
            )}
          </div>
          <div>
            <strong className="mb-1 block text-scania-navy">{isEn ? 'Working Hours:' : 'ساعات پاسخ‌گویی:'}</strong>
            {isEn ? c.workHoursEn : c.workHoursFa}
          </div>
        </div>
      </div>
    </div>
  );
}
