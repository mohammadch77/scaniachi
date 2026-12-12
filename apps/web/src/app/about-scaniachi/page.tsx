'use client';

import React from 'react';
import Link from 'next/link';
import { AppIcon } from '@/components/icons';
import { useStore } from '@/context/store-context';

export default function AboutScaniachiPage() {
  const { isEn, settings } = useStore();
  const about = settings.aboutPage;
  const title = isEn ? about.titleEn : about.titleFa;
  const body = isEn ? about.bodyEn : about.bodyFa;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-hero border border-line bg-white p-6 shadow-soft sm:p-10">
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-line pb-5">
          <img
            src="/images/brand/logo-emblem.jpg"
            alt={isEn ? 'ScaniaChi' : 'اسکانیاچی'}
            className="h-20 w-20 rounded-2xl border border-line object-contain p-1"
          />
          <div>
            <h1 className="text-2xl font-black text-scania-navy">{title}</h1>
            <p className="mt-1 text-xs text-ink-muted">
              {isEn
                ? 'Direct Importer of Genuine European Used Scania Parts'
                : 'واردکننده‌ی مستقیم قطعات اصلی و استوک اروپایی کامیون‌های اسکانیا'}
            </p>
          </div>
        </div>

        <div className="space-y-4 whitespace-pre-line text-sm leading-8 text-ink-soft">{body}</div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { icon: 'shield' as const, t: isEn ? 'Factory Seal Guarantee' : 'تضمین پلمپ و اصالت' },
            { icon: 'video' as const, t: isEn ? 'Real Test Videos' : 'ویدیوی واقعی تست سلامت' },
            { icon: 'truck' as const, t: isEn ? 'Fast Nationwide Dispatch' : 'ارسال سریع به سراسر کشور' },
          ].map((x) => (
            <div key={x.t} className="flex items-center gap-3 rounded-xl border border-line bg-scania-ice/60 p-4">
              <AppIcon name={x.icon} size={20} className="text-scania-blue" />
              <strong className="text-xs font-black text-scania-navy">{x.t}</strong>
            </div>
          ))}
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
