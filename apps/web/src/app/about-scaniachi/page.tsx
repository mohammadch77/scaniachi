'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';

export default function AboutScaniachiPage() {
  const { isEn, settings } = useStore();
  const about = settings.aboutPage;
  const title = isEn ? about.titleEn : about.titleFa;
  const subtitle = isEn ? about.subtitleEn : about.subtitleFa;
  const body = isEn ? about.bodyEn : about.bodyFa;
  const highlights = isEn ? about.highlightsEn : about.highlightsFa;
  const icons = ['shield', 'video', 'truck'] as const;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-10">
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-line pb-5">
          <img
            src={settings.heroBanner.imageUrl || '/images/brand/logo-emblem.jpg'}
            alt={isEn ? settings.header.brandNameEn : settings.header.brandNameFa}
            className="h-20 w-20 rounded-2xl border border-line object-contain p-1"
          />
          <div>
            <h1 className="text-2xl font-black text-scania-navy">{title}</h1>
            <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>
          </div>
        </div>

        <div className="space-y-4 whitespace-pre-line text-sm leading-8 text-ink-soft">{body}</div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(highlights?.length ? highlights : ['تضمین پلمپ و اصالت', 'ویدیوی واقعی تست سلامت', 'ارسال سریع به سراسر کشور']).map(
            (text, idx) => (
              <div key={`${text}-${idx}`} className="flex items-center gap-3 rounded-xl border border-line bg-scania-ice/60 p-4">
                <AppIcon name={icons[idx % icons.length]} size={20} className="text-scania-blue" />
                <strong className="text-xs font-black text-scania-navy">{text}</strong>
              </div>
            ),
          )}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/category/all" className="rounded-full bg-scania-blue px-5 py-2.5 text-xs font-extrabold text-white">
            {isEn ? 'Browse Parts Catalog' : 'مشاهده‌ی فروشگاه قطعات'}
          </Link>
          <Link href="/contact-scaniachi" className="rounded-full border border-line px-5 py-2.5 text-xs font-bold text-scania-navy">
            {isEn ? 'Contact ScaniaChi' : 'تماس با اسکانیاچی'}
          </Link>
        </div>
      </div>
    </div>
  );
}
