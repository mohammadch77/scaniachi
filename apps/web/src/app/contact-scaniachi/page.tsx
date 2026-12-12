'use client';

import React from 'react';
import { SITE_BRAND } from '@scaniachi/shared';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';

export default function ContactScaniachiPage() {
  const { isEn, settings } = useStore();
  const c = settings.contactPage;
  const phones = settings.phones?.length ? settings.phones : SITE_BRAND.phones;
  const tg = settings.socialBanners.telegram;
  const ig = settings.socialBanners.instagram;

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
              <AppIcon name="phone" size={24} className="text-scania-blue" />
            </a>
          ))}

          <a
            href={tg?.url || SITE_BRAND.telegramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-panel border border-blue-200 bg-scania-ice p-5 transition hover:border-scania-blue"
          >
            <div>
              <span className="block text-xs text-scania-blue">{isEn ? 'Telegram Channel & Bot' : 'تلگرام اسکانیاچی'}</span>
              <strong className="font-mono text-sm font-black text-scania-navy" dir="ltr">
                {SITE_BRAND.telegramHandle}
              </strong>
            </div>
            <AppIcon name="send" size={22} className="text-scania-blue" />
          </a>

          <a
            href={ig?.url || SITE_BRAND.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-panel border border-line bg-white p-5 transition hover:border-scania-navy"
          >
            <div>
              <span className="block text-xs text-ink-muted">{isEn ? 'Instagram Page' : 'اینستاگرام اسکانیاچی'}</span>
              <strong className="font-mono text-sm font-black text-scania-navy" dir="ltr">
                {SITE_BRAND.instagramHandle}
              </strong>
            </div>
            <AppIcon name="sparkles" size={22} className="text-scania-navy" />
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-panel border border-line bg-surface-canvas p-4 text-xs text-ink-soft sm:grid-cols-2">
          <div>
            <strong className="mb-1 block text-scania-navy">{isEn ? 'Address:' : 'نشانی:'}</strong>
            {isEn ? c.addressEn : c.addressFa}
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
